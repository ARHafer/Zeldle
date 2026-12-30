import { useEffect, useMemo, useRef, useState } from 'react';
import ItemListCell from './ItemListCell';
import useListNavigation from '../../hooks/useListNavigation';
import type { Item } from '../../types/Item';

import './ItemList.css';

const MIN_CELL_WIDTH: number = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue('--minimum-cell-width'));
const SCROLL_LENGTH: number = MIN_CELL_WIDTH * 2; // The length of 2 cells, barring any longer than the minimum. Close enough, lol.

export default function ItemList(props: { items: Item[], guessedIds: number[], areItemsLoadedFromServer: boolean, hasErrorOccurred: boolean, areControlsEnabled: boolean, onCellClick: (itemId: number) => void; } ) {

    // Searching //
    const [search, setSearch] = useState('');

    // Negligible for performance I know, but I don't like the thought of an effect running every single render for no reason.
    const filteredItems: Item[] = useMemo(() => props.items.filter(item => item.name.toLowerCase().includes(search.toLowerCase())), [props.items, search]);
   
    
    // Scrolling //
    const listRef = useRef<HTMLUListElement>(null);
    const [atListStart, setAtListStart] = useState<boolean>(true);
    const [atListEnd, setAtListEnd] = useState<boolean>(false);

    function scrollList(direction: ('left' | 'right')): void {
        const list = listRef.current;
        if (!list) return;

        const scrollLength: number = direction === 'left' ? -SCROLL_LENGTH : SCROLL_LENGTH; // Because you can't just scroll right, apparently?

        list.scrollBy({
            left: scrollLength,
            behavior: 'smooth'
        });

        // All of this so the list doesn't jump back too far if the player switches from mouse to keyboard.
        const indexChange: number = Math.round(scrollLength / MIN_CELL_WIDTH); // 2 cells. I just have this as a calculation because magic number = bad.
        const lastIndex: number = Math.max(0, filteredItems.length - 1);

        setHighlightedIndex(Math.min(Math.max(highlightedIndex + indexChange, 0), lastIndex));
    }

    useEffect(() => { // For disabling scroll buttons if the list cannot be scrolled any further.
        const list = listRef.current;
        if (!list) return;

        function updateScrollBoundaries(): void {
            if (!list) return;

            const distanceFromStart = list.scrollLeft;
            const distanceFromEnd = (list.scrollWidth - list.clientWidth) - distanceFromStart;

            setAtListStart(distanceFromStart <= 1);
            setAtListEnd(distanceFromEnd <= 1);
        }

        const observer = new ResizeObserver(updateScrollBoundaries);
        observer.observe(list); // Updates the scroll boundaries if the window is resized.

        updateScrollBoundaries();
        list.addEventListener('scroll', updateScrollBoundaries, { passive: true });

        return() => { 
            list.removeEventListener('scroll', updateScrollBoundaries);
            observer.disconnect();
        }
    }, [filteredItems.length]);


    // Keyboard Controls //
    const searchbarRef = useRef<HTMLInputElement>(null);
    const [isSearchbarFocused, setSearchbarFocused] = useState<boolean>(false);
    const [isKeyboardBeingUsed, setKeyboardBeingUsed] = useState<boolean>(false);
    const isKeyboardModeActive: boolean = isKeyboardBeingUsed && props.areControlsEnabled;
    const { highlightedIndex, setHighlightedIndex } = useListNavigation(filteredItems.length, listRef, searchbarRef, props.areControlsEnabled);

    useEffect(() => {
        if (!isKeyboardModeActive) return;

        listRef.current?.children[highlightedIndex]?.scrollIntoView({ 
            inline: 'center',
            block: 'nearest',
            behavior: 'smooth'
         })
    }, [highlightedIndex, isKeyboardModeActive]);

    useEffect(() => { // Reset the highlighted cell if the user searches. (More error prevention more than it is QoL)
        setHighlightedIndex(0);
    }, [search]);

    useEffect(() => { // Multiple cells can't be highlighted with both the keyboard and mouse.
        const keyPressed = () => setKeyboardBeingUsed(true);
        const mouseMoved = () => setKeyboardBeingUsed(false);

        window.addEventListener('keydown', keyPressed);
        window.addEventListener('mousemove', mouseMoved);

        return() => {
            window.removeEventListener('keydown', keyPressed);
            window.removeEventListener('mousemove', mouseMoved);
        }
    }, [isKeyboardModeActive]);


    // Display List //
    const isListEmpty: boolean = props.items.length === 0;
    const listStatus: ListStatus = getListStatus(isListEmpty, props.areItemsLoadedFromServer, props.hasErrorOccurred, props.areControlsEnabled);
    const isSearchDisabled: boolean = listStatus !== 'READY';
    const isErrorMessageShown: boolean = listStatus === 'LOADING_EMPTY' || listStatus === 'ERROR';

    return (
        <div className='item-list-wrapper'>

            <div className='item-list-container'>

                <ul className={`item-list${isKeyboardModeActive && !isSearchbarFocused ? ' keyboard-mode' : ''}`}
                ref={listRef}>

                    {isErrorMessageShown ? (

                    <li className='item-list-error-text'>
                        {listStatus === 'LOADING_EMPTY' ? 'Now loading... If this is taking a while, please refresh the page.'
                        : "A fatal error has occured. Read the error screen for more information."}
                    </li>

                    ) : (

                    filteredItems.map((item, idx) => (
                        <li key={item.id}
                        className={isKeyboardModeActive && !isSearchbarFocused && idx === highlightedIndex ? 'highlighted' : ''}> 
                        <ItemListCell item={item} guessedIds={props.guessedIds} isCellDisabled={!props.areItemsLoadedFromServer || !props.areControlsEnabled} onCellClick={props.onCellClick}/>
                        </li>))
                    )}

                </ul>

            </div>

            <div className='item-list-navigation'>

                <button className='item-list-scroll-button'
                onClick={() => scrollList('left')}
                disabled={isErrorMessageShown || atListStart || !props.areControlsEnabled}>←</button>

                    <div className={`item-list-searchbar-container${isSearchDisabled ? ' no-hover' : ''}`}>

                        <input className='item-list-searchbar'
                        ref={searchbarRef}
                        type='text'
                        placeholder={getSearchbarPlaceholder(listStatus)}
                        value={search}
                        disabled={isSearchDisabled}
                        onChange={(event) => setSearch(event.target.value)}
                        onFocus={() => setSearchbarFocused(true)}
                        onBlur={() => setSearchbarFocused(false)}></input>

                    </div>

                  <button className='item-list-scroll-button' 
                onClick={() => scrollList('right')}
                disabled={isErrorMessageShown || atListEnd || !props.areControlsEnabled}>→</button>

            </div>

        </div>
    )
}

type ListStatus = 'READY' | 'LOADING_FULL' | 'LOADING_EMPTY' | 'ERROR' | 'CONTROLS_DISABLED' 

function getListStatus(isListEmpty: boolean, areItemsLoadedFromServer: boolean, hasErrorOccurred: boolean, areControlsEnabled: boolean): ListStatus {
    if (hasErrorOccurred) return 'ERROR'; // If a fatal error has occured, print an error message.
    if (isListEmpty && !areItemsLoadedFromServer) return 'LOADING_EMPTY'; // If game isn't loaded and cache is empty, display loading message.
    if (!isListEmpty && !areItemsLoadedFromServer) return 'LOADING_FULL'; // If game isn't loaded but cache is populated, display list with disabled searchbar, cells, & no hover animations.
    if (!areControlsEnabled) return 'CONTROLS_DISABLED';
    else return 'READY';
}

function getSearchbarPlaceholder(status: ListStatus): string {
    if (status === 'LOADING_EMPTY' || status === 'LOADING_FULL') return 'Loading, please wait...';
    if (status === 'ERROR' || status === 'CONTROLS_DISABLED') return '';
    else return 'Search item list...';
}