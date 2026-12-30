import { useState } from "react";
import { submitGuess } from "../api/guessApi";
import type { Guess } from "../types/Guess";

export default function useGuess() {

    const [isGuessLoading, setGuessLoading] = useState(false); // Users cannot guess again until the promise is fulfilled and the guess registers.

    async function guessItem(itemId: number): Promise<Guess | null> {
        setGuessLoading(true);

        try {
            return await submitGuess(itemId);
        } catch (error: unknown) {
            console.log(error);
            return null;
        } finally {
            setGuessLoading(false);
        }
    }

    return { guessItem, isGuessLoading }
}