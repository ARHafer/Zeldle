import FeedbackGridRow from "./FeedbackGridRow";
import type { Feedback } from "../../types/Feedback";
import type { GameState } from "../../types/GameState";

import './FeedbackGrid.css';

const MAX_GUESSES = 6;

export default function FeedbackGrid(props: { guessHistory: (Feedback | null)[], gameState: GameState | undefined }) {

    function getNumOfRows(): number {
        if (props.gameState === undefined) return 1;

        const numOfGuesses = MAX_GUESSES - props.gameState.guessesRemaining

        if (props.gameState.gameStatus === 'IN_PROGRESS') return numOfGuesses + 1;
        else return numOfGuesses; // Don't add the extra row if the game ended.
    }

    const rows: (Feedback | null)[] = Array.from({ length: getNumOfRows() }, (_, i) => props.guessHistory[i] ?? null);

    return(
        <div className='feedback-grid-wrapper'>

            <div className='feedback-grid-container'>

                <table className='feedback-grid'>

                    <thead>

                        <tr>
                            <th className='feedback-grid-header'> <span>Item</span> </th>
                            <th className='feedback-grid-header'> <span>Game</span> </th>
                            <th className='feedback-grid-header'> <span>Purpose</span> </th>
                            <th className='feedback-grid-header'> <span>Consumption</span> </th>
                            <th className='feedback-grid-header'> <span>Acquisition</span> </th>
                            <th className='feedback-grid-header'> <span>Range</span> </th>
                            <th className='feedback-grid-header'> <span>Combat</span> </th>
                            <th className='feedback-grid-header'> <span>Control Mode</span> </th>
                        </tr>

                    </thead>

                    <tbody>
                        {rows.map((feedback, i) => (
                            <FeedbackGridRow key={i} feedback={feedback}/>
                        ))}
                    </tbody>
                    
                </table>

            </div>

        </div>
    )
}