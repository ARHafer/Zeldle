import { useEffect, useState } from "react";
import { initializeGame } from "../api/gameApi";
import { loadCachedGame, cacheGame } from "../cache/gameCache"
import type { Game } from "../types/Game";
import type { Guess } from "../types/Guess";
import type { Item } from "../types/Item";

export default function useGame() {

    const [game, setGame] = useState<Game | null>(loadCachedGame);
    const [isGameLoading, setGameLoading] = useState<boolean>(true); // To prevent players from guessing before the actual game is loaded.
    const [gameError, setError] = useState<string | undefined>(undefined);

    const isGameOver: boolean = game !== null && game.gameState.gameStatus !== 'IN_PROGRESS';
    const targetItem: Item | undefined = game?.targetItem;

    function updateGameCache(guessedId: number, guess: Guess): void {
        setGame(currentGame => {

            if (currentGame == null) {
                return currentGame;
            }

            const updatedGame: Game = { 
                ...currentGame,
                gameState: guess.gameState,
                guessedIds: [...currentGame.guessedIds, guessedId],
                guessHistory: [...currentGame.guessHistory, guess.feedback],
                targetItem: guess.targetItem
            };

            cacheGame(updatedGame);
            return updatedGame;
        });
    }

    useEffect(() => {
        initializeGame().then(game => {
        setGame(game);
        cacheGame(game);
        setGameLoading(false);

        }).catch((error) => {
            if (error instanceof Error) setError(error.message);
        });
        
    }, []);

    return { updateGameCache, game, isGameLoading, isGameOver, gameError, targetItem }
}