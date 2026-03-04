import { useEffect, useMemo, useState } from 'react';
import { SolvedGroupCard } from './components/SolvedGroupCard';
import { WordTile } from './components/WordTile';
import { PuzzleResponse, WordGroup } from './types/game';
import './styles/app.css';

const MAX_MISTAKES = 4;

function shuffleWords(words: string[]): string[] {
  // Fisher-Yates shuffle to keep the board randomized each round.
  const clone = [...words];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

export default function App() {
  const [puzzle, setPuzzle] = useState<PuzzleResponse | null>(null);
  const [visibleWords, setVisibleWords] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedGroups, setSolvedGroups] = useState<WordGroup[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Solved words are removed from the active board and shown as solved cards.
  const solvedWordSet = useMemo(() => new Set(solvedGroups.flatMap((group) => group.words)), [solvedGroups]);

  const remainingWords = useMemo(
    () => visibleWords.filter((word) => !solvedWordSet.has(word)),
    [visibleWords, solvedWordSet]
  );

  const gameWon = solvedGroups.length === 4;
  const gameLost = mistakes >= MAX_MISTAKES;
  const gameOver = gameWon || gameLost;

  async function loadNextPuzzle() {
    setLoading(true);
    setError('');
    setMessage('');
    setMistakes(0);
    setSelectedWords([]);
    setSolvedGroups([]);

    try {
      const response = await fetch('http://localhost:8080/api/puzzles/next');
      if (!response.ok) {
        throw new Error(`Failed to fetch puzzle: ${response.status}`);
      }
      const data: PuzzleResponse = await response.json();
      setPuzzle(data);
      setVisibleWords(shuffleWords(data.words));
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : 'Unknown error while loading puzzle');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadNextPuzzle();
  }, []);

  function toggleWordSelection(word: string) {
    if (gameOver || solvedWordSet.has(word)) {
      return;
    }

    setSelectedWords((current) => {
      if (current.includes(word)) {
        return current.filter((item) => item !== word);
      }
      if (current.length >= 4) {
        return current;
      }
      return [...current, word];
    });
  }

  function resetSelected() {
    setSelectedWords([]);
    setMessage('Selection cleared.');
  }

  function shuffleRemaining() {
    setVisibleWords((current) => {
      const unsolved = current.filter((word) => !solvedWordSet.has(word));
      const solved = current.filter((word) => solvedWordSet.has(word));
      return [...shuffleWords(unsolved), ...solved];
    });
  }

  function hasOneAwayHint(guess: string[]): boolean {
    if (!puzzle) {
      return false;
    }

    const unsolvedGroups = puzzle.groups.filter(
      (group) => !solvedGroups.some((solved) => solved.category === group.category)
    );

    // One away means exactly 3 out of 4 guessed words match one unsolved group.
    return unsolvedGroups.some((group) => {
      const overlap = guess.filter((word) => group.words.includes(word)).length;
      return overlap === 3;
    });
  }

  function submitSelection() {
    if (!puzzle || gameOver) {
      return;
    }

    if (selectedWords.length !== 4) {
      setMessage('Select exactly 4 words before submitting.');
      return;
    }

    const guessSet = new Set(selectedWords);

    // A valid solve must exactly match all words in one unsolved group.
    const matchedGroup = puzzle.groups.find((group) => {
      if (solvedGroups.some((solved) => solved.category === group.category)) {
        return false;
      }
      return group.words.every((word) => guessSet.has(word));
    });

    if (matchedGroup) {
      const updatedSolvedGroups = [...solvedGroups, matchedGroup];
      setSolvedGroups(updatedSolvedGroups);
      setSelectedWords([]);

      const difficultyText = matchedGroup.difficulty.replace('_', ' ').toLowerCase();
      setMessage(`Correct: ${matchedGroup.category} (${difficultyText}).`);

      if (updatedSolvedGroups.length === 4) {
        setMessage('Perfect run. You solved all 4 groups.');
      }
      return;
    }

    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);

    const oneAway = hasOneAwayHint(selectedWords);
    if (nextMistakes >= MAX_MISTAKES) {
      setMessage('Game over: 4 mistakes reached.');
      setSolvedGroups(puzzle.groups);
    } else if (oneAway) {
      setMessage(`Incorrect. One away! Mistakes: ${nextMistakes}/${MAX_MISTAKES}`);
    } else {
      setMessage(`Incorrect. Mistakes: ${nextMistakes}/${MAX_MISTAKES}`);
    }
  }

  if (loading) {
    return <main className="app-shell">Loading puzzle...</main>;
  }

  if (error) {
    return (
      <main className="app-shell">
        <p className="status-text error">{error}</p>
        <button type="button" className="control-button" onClick={() => void loadNextPuzzle()}>
          Retry
        </button>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header>
        <h1>WordGroup</h1>
        <p className="subtitle">Find 4 groups of 4 connected words.</p>
      </header>

      <section className="status-row">
        <p>Puzzle: {puzzle?.puzzleId}</p>
        <p>Mistakes: {mistakes}/{MAX_MISTAKES}</p>
      </section>

      {solvedGroups.length > 0 && (
        <section className="solved-groups-grid">
          {solvedGroups.map((group) => (
            <SolvedGroupCard key={group.category} group={group} />
          ))}
        </section>
      )}

      <section className="board-grid">
        {remainingWords.map((word) => (
          <WordTile
            key={word}
            word={word}
            selected={selectedWords.includes(word)}
            disabled={gameOver}
            onClick={toggleWordSelection}
          />
        ))}
      </section>

      <section className="control-row">
        <button type="button" className="control-button" onClick={submitSelection} disabled={gameOver}>
          Submit
        </button>
        <button type="button" className="control-button" onClick={shuffleRemaining} disabled={gameOver}>
          Shuffle
        </button>
        <button type="button" className="control-button" onClick={resetSelected} disabled={gameOver}>
          Deselect All
        </button>
        <button type="button" className="control-button primary" onClick={() => void loadNextPuzzle()}>
          Next Puzzle
        </button>
      </section>

      {message && <p className="status-text">{message}</p>}
      {gameWon && <p className="status-text success">You win.</p>}
      {gameLost && <p className="status-text error">Better luck next puzzle.</p>}
    </main>
  );
}
