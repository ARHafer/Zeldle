import { useEffect, useRef, useState } from 'react';
import './DebugMenu.css';

export default function DebugMenu(props: {itemError?: string, gameError?: string}) {

    const itemErrorOccurred: boolean = props.itemError !== undefined;
    const gameErrorOccurred: boolean = props.gameError !== undefined;
    const textboxRef = useRef<HTMLDivElement>(null);
    const [numOfLines, setNumOfLines] = useState(1);

    const headerMessage: string = // I put HTML error codes in place of memory addresses c: 
    props.itemError !== undefined && props.gameError !== undefined ? 'CallBack(3) 00000503 00000503' : // 503 for both, since the only way this'll happen is if the server is down.
    props.itemError !== undefined ? 'CallBack(1) 00000404 00000200' :
    props.gameError !== undefined ? 'CallBack(2) 00000200 00000500' :
    'APP DEBUG'

    // In order to make sure that colons line the left side of the screen, I've gotta account for newlines made via text wrapping.
    useEffect(() => {
        const textbox = textboxRef.current;
        if (!textbox) return;

        function getNumOfLines(): void {
            if (!textbox) return;

            const lineHeight: number = parseInt(getComputedStyle(textbox).lineHeight);
            setNumOfLines(Math.round(textbox.scrollHeight / lineHeight));
        }

        const observer = new ResizeObserver(getNumOfLines);
        observer.observe(textbox);

        getNumOfLines();

        return() => observer.disconnect();
    }, []);

    return (
        <div className='debug-menu-container'>

           <div className='debug-menu-header'> <p>&thinsp;&thinsp;{headerMessage}</p> {itemErrorOccurred || gameErrorOccurred ? '' : <p>'ESC' TO CLOSE</p>} </div>

           <div className='debug-menu'>
                <div className='debug-menu-colons'>{Array(numOfLines).fill(':').join('\n')}</div>

                <div className='debug-menu-textbox' ref={textboxRef}>
                    &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; I LOVE YOU 00000000 
                    <br/>
                    <br/>
                    <br/>
                    &ensp;&ensp;APP VITALS <br/>
                    &ensp;&ensp;----------
                    <br/>
                    <br/>
                    {itemErrorOccurred ? 
                    /* These variables are complete BS, lol. Just adding to the look of an authentic debugger.
                       I was going to add real memory addresses, but something something Java something something garbage collector. */
                    <p className='bad'> &nbsp;&thinsp;&thinsp;GOTITEMS = 0_BAD <br/><br/> {props.itemError} </p> :
                    <p className='good'> &nbsp;&thinsp;&thinsp;GOTITEMS = 1_GOOD </p>}
                    <br/>
                    <br/>
                    <br/>
                    {gameErrorOccurred ? 
                    <p className='bad'> &nbsp;&thinsp;&thinsp;GAMEINIT = 0_BAD <br/><br/> {props.gameError} </p> :
                    <p className='good'> &nbsp;&thinsp;&thinsp;GAMEINIT = 1_GOOD </p>}
                    <br/>
                    <br/>
                    <br/>
                    <br/>
                    <br/>
                    &ensp;&ensp;APP INFO <br/>
                    &ensp;&ensp;--------
                    <br/>
                    <br/>
                    &nbsp;&thinsp; {'['}AppVersion:INDEV{']'} <br/>
                    &ensp; {'['}Creator:ARHafer@GitHub{']'} <br/>
                    &emsp;&emsp;&ensp; {'['}Date:26-12-01 14:41:25{']'} <br/>
                    &emsp;&ensp; ZELDLE 00000000 00000000 <br/>
                    <br/>
                    <br/>
                    My name is Aidan Hafer. This is my top secret menu. Keep it between us, OK?
                </div>
            </div>

        </div>
    )
}