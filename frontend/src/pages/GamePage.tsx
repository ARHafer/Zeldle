import ItemList from '../components/ItemList/ItemList';
import FeedbackGrid from '../components/FeedbackGrid/FeedbackGrid';
import DebugMenu from '../components/DebugMenu/DebugMenu';
import { usePreloadItemImages } from '../hooks/usePreloadImages';
import useItems from '../hooks/useItems';
import useGuess from '../hooks/useGuess'
import useGame from '../hooks/useGame'
import useDebugMenu from '../hooks/useDebugMenu';

import './GamePage.css';

/* 
 * (The [still] ever growing) TODO: 
 * Add pop-ups for game win / loss.
 * Add health meter.
 * Finish FeedbackGrid styling (game release arrows & animations).
 * Beta styling & sound effects for rest of site.
 * Fix guess ordering -- It's a frontend issue, seems to be ordering by item ID when loading from cache.
 * Debugging and code clean-up!!!
 * Add contact / bug-reporting functionality.
 * Redesign mobile UI.
 * Final revision for beta styling.
 * Beta release!!!
 */

function GamePage() {

  const { items, areItemsLoadedFromServer, itemError } = useItems();
  const { guessItem, isGuessLoading } = useGuess();
  const { updateGameCache, game, isGameLoading, isGameOver, gameError, targetItem } = useGame();
  const { wasDebugCodeEntered } = useDebugMenu();

  const hasErrorOccurred: boolean = itemError !== undefined || gameError !== undefined;

  usePreloadItemImages(items);

  async function handleCellClick(itemId: number): Promise<void> {
    if (isGuessLoading || isGameLoading || game?.guessedIds.includes(itemId)) {
      return;
    }

    const guess = await guessItem(itemId)
 
    if (guess !== null) {
      updateGameCache(itemId, guess);
    }
  }

  return (
    <main className={`game-page${hasErrorOccurred ? ' error' : ''}`}>

      {hasErrorOccurred || wasDebugCodeEntered ? <DebugMenu itemError={itemError} gameError={gameError}/> : ''}

      <FeedbackGrid guessHistory={game?.guessHistory ?? []} gameState={game?.gameState}/>
      <ItemList items={items} guessedIds={game?.guessedIds ?? []} areItemsLoadedFromServer={areItemsLoadedFromServer} hasErrorOccurred={hasErrorOccurred} 
      areControlsEnabled={!isGameOver && !wasDebugCodeEntered} onCellClick={handleCellClick}/>

    </main>
  )
}

export default GamePage