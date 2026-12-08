import { useState } from "react";
import { submitGuess } from "../api/guessApi";
import type { Guess } from "../types/Guess";

export default function useGuess() {

    const [isGuessLoading, setIsLoading] = useState(false); // Users cannot guess again until the promise is fulfilled and the guess registers.

    async function guessItem(itemId: number): Promise<Guess | null> {
        setIsLoading(true);

        try {
            return await submitGuess(itemId);
        } catch (error: unknown) {
            console.log(error);
            return null;
        } finally {
            setIsLoading(false);
        }
    }

    return { guessItem, isGuessLoading }
}