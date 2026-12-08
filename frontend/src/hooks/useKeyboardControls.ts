import { useEffect, useRef, useState, type RefObject } from "react";

/* 
 * Here's a debug code hint:
 * C-Buttons are bound to your arrow keys.
 * D-Pad directions are bound to W, A, S, and D.
 * The START button is bound to your enter key.
 * ...and do not worry about what you do not have...
 */

const DEBUG_CODE: string = import.meta.env.VITE_DEBUG_CODE.split(",");
const CODE_TIMEOUT: number = 1000;

export function useKeyboardControls(listLength: number, listRef: RefObject<HTMLUListElement | null>, searchbarRef: RefObject<HTMLInputElement | null>,
    debugMenuOpen: boolean, setDebugMenuOpen: React.Dispatch<React.SetStateAction<boolean>>) {

    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const keyHistory = useRef<string[]>([]);
    const lastKeyPressTime = useRef<number>(Date.now());

    useEffect(() => {

        // For a small little easter egg, this code was not easy to implement. Fun though!
        function detectCode(event: KeyboardEvent): boolean {
            if (event.repeat) return false;
            
            const now: number = Date.now();

            if (now - lastKeyPressTime.current > CODE_TIMEOUT) keyHistory.current = [];
            lastKeyPressTime.current = now;

            keyHistory.current.push(event.key.toLowerCase());

            if (keyHistory.current.length > DEBUG_CODE.length) keyHistory.current.shift(); // Without this, you'd have to sit and wait before you could enter the code.

            const codeDetected: boolean = keyHistory.current.length === DEBUG_CODE.length && keyHistory.current.every((key, idx) => key === DEBUG_CODE[idx]);

            if (codeDetected) keyHistory.current = [];
            return codeDetected;
        }

        function navigateList(event: KeyboardEvent): void { 
            if (event.ctrlKey || event.altKey || event.metaKey) return; // The app acknowledging ctrl, alt, or windows key presses would feel pretty janky.
        
            if (detectCode(event)) {
                setDebugMenuOpen(true);
                return;
            }

            if (document.activeElement === searchbarRef.current) {

                if (event.key === 'Escape' && debugMenuOpen) {
                    event.preventDefault();
                    setDebugMenuOpen(false);
                } 
                        
                if (event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'ArrowLeft'  || event.key === 'Enter' || event.key === 'Escape') {
                    event.preventDefault();
                    searchbarRef.current?.blur();
                } 
                
                return;
            }
        
            switch (event.key) {
                case 'ArrowRight':
                    event.preventDefault();
                    setHighlightedIndex(idx => Math.max(0, Math.min(idx + 1, listLength - 1)));
                    break;
                        
                case 'ArrowLeft':
                    event.preventDefault();
                    setHighlightedIndex(idx => Math.max(idx - 1, 0));
                    break;
        
                case 'ArrowDown':
                    event.preventDefault();
                    searchbarRef.current?.focus();
                    break;
        
                case 'Enter':
                    event.preventDefault();
        
                    const highlightedCell: Element | undefined = listRef.current?.children[highlightedIndex];
                    highlightedCell?.querySelector('button')?.click();
                    break;
        
                case 'Backspace': // Pressing backspace on a disabled cell caused the page to close, at least on FireFox.
                    event.preventDefault();
                    searchbarRef.current?.focus();
                    break;
                
                case 'Escape':
                    event.preventDefault();
                    if (debugMenuOpen) setDebugMenuOpen(false);
                    break;
        
                default:
                    if (event.key.length === 1) searchbarRef.current?.focus();
            }
        }

        window.addEventListener('keydown', navigateList);
        return () => window.removeEventListener('keydown', navigateList);
    }, [listLength, highlightedIndex, debugMenuOpen]);

    return { highlightedIndex, setHighlightedIndex }
}