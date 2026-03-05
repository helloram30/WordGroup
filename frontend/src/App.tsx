import { useEffect, useMemo, useState } from 'react';
import { SolvedGroupCard } from './components/SolvedGroupCard';
import { WordTile } from './components/WordTile';
import { PUZZLE_CATALOG } from './data/puzzleCatalog';
import {
  AuthSession,
  loginAsGuest,
  loginWithGoogleIdToken,
  loginWithUsername,
  refreshAuthSession,
  registerWithUsername
} from './services/firebaseAuthRest';
import { fetchSolvedPuzzleIds, saveSolvedPuzzleIds } from './services/progressRest';
import { PuzzleResponse, WordGroup } from './types/game';
import './styles/app.css';

const MAX_MISTAKES = 4;
const SESSION_STORAGE_KEY = 'wordgroup-session';
const GOOGLE_NONCE_KEY = 'wordgroup-google-nonce';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const USERNAME_PATTERN = /^[a-z0-9_]+$/;

function shuffleWords(words: string[]): string[] {
  const clone = [...words];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [clone[index], clone[randomIndex]] = [clone[randomIndex], clone[index]];
  }
  return clone;
}

function readStoredSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

function persistSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function pickNextPuzzle(solvedPuzzleIds: Set<string>, lastPuzzleId: string | null): PuzzleResponse | null {
  const unsolved = PUZZLE_CATALOG.filter((puzzle) => !solvedPuzzleIds.has(puzzle.puzzleId));
  if (unsolved.length === 0) {
    return null;
  }

  const withoutImmediateRepeat = unsolved.filter((puzzle) => puzzle.puzzleId !== lastPuzzleId);
  const pool = withoutImmediateRepeat.length > 0 ? withoutImmediateRepeat : unsolved;
  return pool[Math.floor(Math.random() * pool.length)];
}

function readGoogleIdTokenFromHash(): string | null {
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  if (!hash) {
    return null;
  }

  const params = new URLSearchParams(hash);
  const idToken = params.get('id_token');
  const returnedNonce = params.get('nonce');
  const expectedNonce = localStorage.getItem(GOOGLE_NONCE_KEY);

  if (!idToken || !returnedNonce || returnedNonce !== expectedNonce) {
    return null;
  }

  localStorage.removeItem(GOOGLE_NONCE_KEY);
  window.history.replaceState({}, document.title, window.location.pathname);
  return idToken;
}

function startGoogleLogin(): void {
  if (!GOOGLE_CLIENT_ID) {
    return;
  }

  const nonce = crypto.randomUUID();
  localStorage.setItem(GOOGLE_NONCE_KEY, nonce);

  const redirectUri = `${window.location.origin}${window.location.pathname}`;
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'id_token');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('prompt', 'select_account');

  window.location.assign(url.toString());
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => readStoredSession());
  const [authLoading, setAuthLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [solvedPuzzleIds, setSolvedPuzzleIds] = useState<Set<string>>(new Set());
  const [lastPuzzleId, setLastPuzzleId] = useState<string | null>(null);

  const [puzzle, setPuzzle] = useState<PuzzleResponse | null>(null);
  const [visibleWords, setVisibleWords] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedGroups, setSolvedGroups] = useState<WordGroup[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasRecordedSolve, setHasRecordedSolve] = useState(false);

  const solvedWordSet = useMemo(() => new Set(solvedGroups.flatMap((group) => group.words)), [solvedGroups]);
  const remainingWords = useMemo(
    () => visibleWords.filter((word) => !solvedWordSet.has(word)),
    [visibleWords, solvedWordSet]
  );

  const gameWon = solvedGroups.length === 4;
  const gameLost = mistakes >= MAX_MISTAKES;
  const gameOver = gameWon || gameLost;

  async function runWithRefresh<T>(operation: (activeSession: AuthSession) => Promise<T>): Promise<T> {
    if (!session) {
      throw new Error('Not authenticated');
    }

    try {
      return await operation(session);
    } catch (operationError) {
      const messageText = operationError instanceof Error ? operationError.message : '';
      if (messageText !== 'AUTH_EXPIRED') {
        throw operationError;
      }

      const refreshed = await refreshAuthSession(session);
      setSession(refreshed);
      persistSession(refreshed);
      return operation(refreshed);
    }
  }

  function clearAuthState() {
    setSession(null);
    setAuthError('');
    setSolvedPuzzleIds(new Set());
    setPuzzle(null);
    setVisibleWords([]);
    setSelectedWords([]);
    setSolvedGroups([]);
    setError('');
    setMessage('');
    setLastPuzzleId(null);
    persistSession(null);
  }

  function loadPuzzleRound(nextPuzzle: PuzzleResponse | null) {
    if (!nextPuzzle) {
      setPuzzle(null);
      setVisibleWords([]);
      setError('You solved all available puzzles. Reset progress to replay them.');
      return;
    }

    setError('');
    setMessage('');
    setMistakes(0);
    setSelectedWords([]);
    setSolvedGroups([]);
    setHasRecordedSolve(false);
    setPuzzle(nextPuzzle);
    setVisibleWords(shuffleWords(nextPuzzle.words));
    setLastPuzzleId(nextPuzzle.puzzleId);
  }

  async function loadProfileAndPuzzle() {
    if (!session) {
      return;
    }

    setLoading(true);
    try {
      const solved = await runWithRefresh(fetchSolvedPuzzleIds);
      setSolvedPuzzleIds(solved);
      const nextPuzzle = pickNextPuzzle(solved, lastPuzzleId);
      loadPuzzleRound(nextPuzzle);
    } catch {
      setError('Could not load saved progress.');
    } finally {
      setLoading(false);
    }
  }

  async function saveProgress(nextSolved: Set<string>) {
    await runWithRefresh((activeSession) => saveSolvedPuzzleIds(activeSession, nextSolved));
  }

  async function authenticate(operation: () => Promise<AuthSession>) {
    setAuthLoading(true);
    setAuthError('');

    try {
      const nextSession = await operation();
      setSession(nextSession);
      persistSession(nextSession);
      setUsernameInput('');
      setPasswordInput('');
    } catch (requestError) {
      setAuthError(requestError instanceof Error ? requestError.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
      setAuthReady(true);
    }
  }

  async function handleRegister() {
    const normalizedUsername = usernameInput.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(normalizedUsername)) {
      setAuthError('Username can contain only lowercase letters, numbers, and underscore.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    await authenticate(() => registerWithUsername(normalizedUsername, passwordInput));
  }

  async function handleLogin() {
    const normalizedUsername = usernameInput.trim().toLowerCase();
    await authenticate(() => loginWithUsername(normalizedUsername, passwordInput));
  }

  async function handleGuestLogin() {
    await authenticate(loginAsGuest);
  }

  async function handleLogout() {
    clearAuthState();
  }

  async function handleResetProgress() {
    try {
      const cleared = new Set<string>();
      await saveProgress(cleared);
      setSolvedPuzzleIds(cleared);
      setLastPuzzleId(null);
      loadPuzzleRound(pickNextPuzzle(cleared, null));
      setMessage('Progress reset.');
    } catch {
      setError('Could not reset progress.');
    }
  }

  async function loadNextPuzzle() {
    loadPuzzleRound(pickNextPuzzle(solvedPuzzleIds, lastPuzzleId));
  }

  useEffect(() => {
    async function resolveInitialAuth() {
      const googleIdToken = readGoogleIdTokenFromHash();
      if (googleIdToken) {
        await authenticate(() => loginWithGoogleIdToken(googleIdToken));
        return;
      }
      setAuthReady(true);
    }

    void resolveInitialAuth();
  }, []);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    if (!session) {
      setLoading(false);
      return;
    }

    void loadProfileAndPuzzle();
  }, [session, authReady]);

  useEffect(() => {
    if (!gameWon || !puzzle || hasRecordedSolve) {
      return;
    }
    const solvedPuzzleId = puzzle.puzzleId;

    async function persistSolve() {
      try {
        const nextSolved = new Set(solvedPuzzleIds);
        nextSolved.add(solvedPuzzleId);
        await saveProgress(nextSolved);
        setSolvedPuzzleIds(nextSolved);
        setHasRecordedSolve(true);
      } catch {
        setMessage('Could not save solved puzzle progress.');
      }
    }

    void persistSolve();
  }, [gameWon, puzzle, hasRecordedSolve]);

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

    return unsolvedGroups.some((group) => {
      const overlap = guess.filter((word) => group.words.includes(word)).length;
      return overlap === 3;
    });
  }

  function submitSelection() {
    if (!puzzle || gameOver) {
      return;
    }
    const activePuzzle = puzzle;

    if (selectedWords.length !== 4) {
      setMessage('Select exactly 4 words before submitting.');
      return;
    }

    const guessSet = new Set(selectedWords);
    const matchedGroup = activePuzzle.groups.find((group) => {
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

    if (nextMistakes >= MAX_MISTAKES) {
      setMessage('Game over: 4 mistakes reached.');
      setSolvedGroups(activePuzzle.groups);
    } else if (hasOneAwayHint(selectedWords)) {
      setMessage(`Incorrect. One away! Mistakes: ${nextMistakes}/${MAX_MISTAKES}`);
    } else {
      setMessage(`Incorrect. Mistakes: ${nextMistakes}/${MAX_MISTAKES}`);
    }
  }

  if (!authReady || loading) {
    return <main className="app-shell">Loading...</main>;
  }

  if (!session) {
    return (
      <main className="app-shell auth-shell">
        <header>
          <h1>WordGroup</h1>
          <p className="subtitle">Create an account, sign in, continue with Google, or play as guest.</p>
        </header>

        <section className="auth-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={usernameInput}
            onChange={(event) => setUsernameInput(event.target.value)}
            placeholder="letters, numbers, underscore"
            disabled={authLoading}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={passwordInput}
            onChange={(event) => setPasswordInput(event.target.value)}
            placeholder="Minimum 6 characters"
            disabled={authLoading}
          />

          <div className="control-row">
            <button type="button" className="control-button primary" onClick={() => void handleLogin()} disabled={authLoading}>
              Login
            </button>
            <button type="button" className="control-button" onClick={() => void handleRegister()} disabled={authLoading}>
              Register
            </button>
            <button type="button" className="control-button" onClick={() => void handleGuestLogin()} disabled={authLoading}>
              Play as Guest
            </button>
            {GOOGLE_CLIENT_ID && (
              <button type="button" className="control-button" onClick={startGoogleLogin} disabled={authLoading}>
                Continue with Google
              </button>
            )}
          </div>

          {authError && <p className="status-text error">{authError}</p>}
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="app-shell">
        <p className="status-text error">{error}</p>
        <div className="control-row">
          <button type="button" className="control-button" onClick={() => void loadNextPuzzle()}>
            Retry
          </button>
          <button type="button" className="control-button" onClick={() => void handleResetProgress()}>
            Reset Progress
          </button>
          <button type="button" className="control-button" onClick={() => void handleLogout()}>
            Logout
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header>
        <h1>WordGroup</h1>
        <p className="subtitle">Find 4 groups of 4 connected words.</p>
        <p className="subtitle">Player: {session.username} {session.isAnonymous ? '(guest)' : '(account)'}</p>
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
        <button type="button" className="control-button" onClick={() => void handleResetProgress()}>
          Reset Progress
        </button>
        <button type="button" className="control-button" onClick={() => void handleLogout()}>
          Logout
        </button>
      </section>

      {message && <p className="status-text">{message}</p>}
      {gameWon && <p className="status-text success">You win.</p>}
      {gameLost && <p className="status-text error">Better luck next puzzle.</p>}
    </main>
  );
}
