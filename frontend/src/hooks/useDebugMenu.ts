import { useEffect, useRef, useState } from "react";

/* 
 * Here's a debug code hint:
 * C-Buttons are bound to your arrow keys.
 * D-Pad directions are bound to W, A, S, and D.
 * The START button is bound to your enter key.
 * ...and do not worry about what you do not have...
 */

const DEBUG_CODE: string = import.meta.env.VITE_DEBUG_CODE.split(",");
const CODE_TIMEOUT: number = 1000;

export default function useDebugMenu() {
    
    const [wasDebugCodeEntered, setDebugCodeEntered] = useState<boolean>(false);
    const keyHistory = useRef<string[]>([]);
    const lastKeyPressTime = useRef<number>(Date.now());

    useEffect(() => {
        function toggleDebugMenu(event: KeyboardEvent): void {
            if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
            if (wasDebugCodeEntered && event.key === 'Escape') setDebugCodeEntered(false);
            
            const now: number = Date.now();

            if (now - lastKeyPressTime.current > CODE_TIMEOUT) keyHistory.current = [];

            lastKeyPressTime.current = now;
            keyHistory.current.push(event.key.toLowerCase());

            if (keyHistory.current.length > DEBUG_CODE.length) keyHistory.current.shift(); // Without this, you'd have to sit and wait before you could enter the code.

            if (keyHistory.current.length === DEBUG_CODE.length && keyHistory.current.every((key, idx) => key === DEBUG_CODE[idx])) {
                setDebugCodeEntered(true);
                keyHistory.current = [];
            }

            if (wasDebugCodeEntered) {
                if (event.key === 'Escape') setDebugCodeEntered(false);
                if (event.key === 'Backspace') event.preventDefault(); // SERIOUSLY, WHY DOES FIREFOX DO THAT?!
            }
        }

        window.addEventListener('keydown', toggleDebugMenu);
        return () => window.removeEventListener('keydown', toggleDebugMenu);
    });

    return { wasDebugCodeEntered }
}