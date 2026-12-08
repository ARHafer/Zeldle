import { useState } from 'react';
import { usePreloadItemImages } from '../hooks/usePreloadImages.ts';
import ItemList from '../components/ItemList/ItemList';
import FeedbackGrid from '../components/FeedbackGrid/FeedbackGrid';
import DebugMenu from '../components/DebugMenu/DebugMenu.tsx';
import useItems from '../hooks/useItems';
import useGuess from '../hooks/useGuess'
import useGame from '../hooks/useGame'

import './GamePage.css';

/* 
 * (The [still] ever growing) TODO: 
 * Add pop-ups for game win / loss.
 * Add health meter.
 * Add contact / bug-reporting functionality.
 * Finish FeedbackGrid styling (game release arrows & animations).
 * Beta styling & sound effects for rest of site.
 * Fix guess ordering.
 * Final debugging and code clean-up.
 * Redesign mobile UI.
 * Final revision for beta styling.
 * Beta release!!!
 */

function GamePage() {

  const { items, isItemListLoadedFromServer, itemError } = useItems();
  const { guessItem, isGuessLoading } = useGuess();
  const { updateGameCache, game, isGameLoading, gameError } = useGame();
  const [debugMenuOpen, setDebugMenuOpen] = useState(false);
  const errorOccurred: boolean = itemError !== undefined || gameError !== undefined;

  usePreloadItemImages(items);

  async function handleCellClick(itemId: number): Promise<void> {
    if (isGameLoading || game == null || game.guessedIds.includes(itemId)) {
      return;
    }

    const guess = await guessItem(itemId)
 
    if (guess != null) {
      updateGameCache(itemId, guess);
    }
  }

  return (
    <main className={`game-page${errorOccurred ? ' error' : ''}`}>

      {errorOccurred || debugMenuOpen ? <DebugMenu itemError={itemError} gameError={gameError}/> : ''}

      <FeedbackGrid guessHistory={game?.guessHistory ?? []} gameState={game?.gameState}/>
      <ItemList items={items} guessedIds={game?.guessedIds ?? []} isGuessLoading={isGuessLoading} isLoadedFromServer={isItemListLoadedFromServer} 
      errorOccurred={errorOccurred} debugMenuOpen={debugMenuOpen} setDebugMenuOpen={setDebugMenuOpen} onCellClick={handleCellClick}/>

    </main>
  )
}

export default GamePage