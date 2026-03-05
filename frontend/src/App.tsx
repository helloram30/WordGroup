import { useEffect, useMemo, useState } from 'react';
import { SolvedGroupCard } from './components/SolvedGroupCard';
import { WordTile } from './components/WordTile';
import { AuthResponse, GoogleLoginStatus, PuzzleResponse, SessionState, WordGroup } from './types/game';
import './styles/app.css';

const MAX_MISTAKES = 4;
const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL ?? 'http://localhost:8080';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? `${BACKEND_BASE_URL}/api`;
const GOOGLE_LOGIN_URL = import.meta.env.VITE_GOOGLE_LOGIN_URL ?? `${BACKEND_BASE_URL}/oauth2/authorization/google`;
const SESSION_STORAGE_KEY = 'wordgroup-session';

function shuffleWords(words: string[]): string[] {
  // Fisher-Yates shuffle to keep the board randomized each round.
  const clone = [...words];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [clone[index], clone[randomIndex]] = [clone[randomIndex], clone[index]];
  }
  return clone;
}

function readStoredSession(): SessionState | null {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as SessionState;
    if (parsed.token && parsed.username) {
      return parsed;
    }
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  return null;
}

export default function App() {
  const [session, setSession] = useState<SessionState | null>(() => readStoredSession());
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [googleLoginEnabled, setGoogleLoginEnabled] = useState(false);

  const [puzzle, setPuzzle] = useState<PuzzleResponse | null>(null);
  const [visibleWords, setVisibleWords] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedGroups, setSolvedGroups] = useState<WordGroup[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasRecordedSolve, setHasRecordedSolve] = useState(false);

  // Solved words are removed from the active board and shown as solved cards.
  const solvedWordSet = useMemo(() => new Set(solvedGroups.flatMap((group) => group.words)), [solvedGroups]);

  const remainingWords = useMemo(
    () => visibleWords.filter((word) => !solvedWordSet.has(word)),
    [visibleWords, solvedWordSet]
  );

  const gameWon = solvedGroups.length === 4;
  const gameLost = mistakes >= MAX_MISTAKES;
  const gameOver = gameWon || gameLost;

  function clearSession() {
    setSession(null);
    setPuzzle(null);
    setVisibleWords([]);
    setSelectedWords([]);
    setSolvedGroups([]);
    setMessage('');
    setError('');
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  function handleAuthSuccess(result: AuthResponse): SessionState {
    const nextSession: SessionState = {
      token: result.token,
      username: result.username,
      guest: result.guest,
      guestId: result.guest ? (result.guestId ?? null) : null
    };

    setSession(nextSession);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setAuthError('');
    setUsernameInput('');
    setPasswordInput('');
    return nextSession;
  }

  async function renewGuestSession(guestId: string): Promise<SessionState | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId })
      });

      if (!response.ok) {
        return null;
      }

      const data: AuthResponse = await response.json();
      return handleAuthSuccess(data);
    } catch {
      return null;
    }
  }

  async function callApi(
    path: string,
    options: RequestInit = {},
    allowRetry = true,
    overrideSession: SessionState | null = null
  ): Promise<Response> {
    const activeSession = overrideSession ?? session;
    const headers = new Headers(options.headers ?? {});

    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (activeSession?.token) {
      headers.set('X-Auth-Token', activeSession.token);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });

    // If backend restarted, guest token can expire; reissue token using persisted guestId.
    if (response.status === 401 && allowRetry && activeSession?.guest && activeSession.guestId) {
      const renewedSession = await renewGuestSession(activeSession.guestId);
      if (renewedSession) {
        return callApi(path, options, false, renewedSession);
      }
    }

    if (response.status === 401) {
      clearSession();
      throw new Error('Session expired. Please sign in again.');
    }

    return response;
  }

  async function submitAuth(path: '/auth/register' | '/auth/login') {
    setAuthLoading(true);
    setAuthError('');

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Authentication failed (${response.status})`);
      }

      const data: AuthResponse = await response.json();
      handleAuthSuccess(data);
    } catch (requestError) {
      setAuthError(requestError instanceof Error ? requestError.message : 'Authentication request failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function loginAsGuest() {
    setAuthLoading(true);
    setAuthError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId: session?.guest ? session.guestId ?? null : null })
      });

      if (!response.ok) {
        throw new Error(`Guest login failed (${response.status})`);
      }

      const data: AuthResponse = await response.json();
      handleAuthSuccess(data);
    } catch (requestError) {
      setAuthError(requestError instanceof Error ? requestError.message : 'Guest login failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function recordSolvedPuzzle(puzzleId: string) {
    if (hasRecordedSolve) {
      return;
    }

    try {
      const response = await callApi(`/puzzles/${puzzleId}/complete`, { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Could not save solved puzzle (${response.status})`);
      }
      setHasRecordedSolve(true);
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : 'Could not save progress');
    }
  }

  async function resetProgress() {
    try {
      const response = await callApi('/puzzles/progress/reset', { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Could not reset progress (${response.status})`);
      }

      setMessage('Progress reset. Loading a fresh puzzle...');
      await loadNextPuzzle();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not reset progress');
    }
  }

  async function loadNextPuzzle() {
    if (!session) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    setMistakes(0);
    setSelectedWords([]);
    setSolvedGroups([]);
    setHasRecordedSolve(false);

    try {
      const response = await callApi('/puzzles/next');
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to fetch puzzle: ${response.status}`);
      }
      const data: PuzzleResponse = await response.json();
      setPuzzle(data);
      setVisibleWords(shuffleWords(data.words));
    } catch (fetchError) {
      setPuzzle(null);
      setVisibleWords([]);
      setError(fetchError instanceof Error ? fetchError.message : 'Unknown error while loading puzzle');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // OAuth callback from backend sends token details in query params.
    const params = new URLSearchParams(window.location.search);
    const token = params.get('authToken');
    const username = params.get('username');
    const guest = params.get('guest') === 'true';
    const authErrorFromQuery = params.get('authError');

    if (authErrorFromQuery) {
      setAuthError('Google sign-in failed. Please try again.');
    }

    if (token && username) {
      handleAuthSuccess({ token, username, guest, guestId: null });
    }

    if (token || authErrorFromQuery) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    async function loadGoogleStatus() {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/google/enabled`);
        if (!response.ok) {
          return;
        }
        const status: GoogleLoginStatus = await response.json();
        setGoogleLoginEnabled(status.enabled);
      } catch {
        setGoogleLoginEnabled(false);
      }
    }

    void loadGoogleStatus();
  }, []);

  useEffect(() => {
    if (session) {
      void loadNextPuzzle();
    }
  }, [session]);

  useEffect(() => {
    if (gameWon && puzzle) {
      void recordSolvedPuzzle(puzzle.puzzleId);
    }
  }, [gameWon, puzzle]);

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

  if (!session) {
    return (
      <main className="app-shell auth-shell">
        <header>
          <h1>WordGroup</h1>
          <p className="subtitle">Create an account, sign in, or play as guest.</p>
        </header>

        <section className="auth-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={usernameInput}
            onChange={(event) => setUsernameInput(event.target.value)}
            placeholder="Enter username"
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
            <button
              type="button"
              className="control-button primary"
              onClick={() => void submitAuth('/auth/login')}
              disabled={authLoading}
            >
              Login
            </button>
            <button
              type="button"
              className="control-button"
              onClick={() => void submitAuth('/auth/register')}
              disabled={authLoading}
            >
              Register
            </button>
            <button type="button" className="control-button" onClick={() => void loginAsGuest()} disabled={authLoading}>
              Play as Guest
            </button>
            {googleLoginEnabled && (
              <a className="control-link" href={GOOGLE_LOGIN_URL}>
                Continue with Google
              </a>
            )}
          </div>

          {authError && <p className="status-text error">{authError}</p>}
        </section>
      </main>
    );
  }

  if (loading) {
    return <main className="app-shell">Loading puzzle...</main>;
  }

  if (error) {
    return (
      <main className="app-shell">
        <p className="status-text error">{error}</p>
        <div className="control-row">
          <button type="button" className="control-button" onClick={() => void loadNextPuzzle()}>
            Retry
          </button>
          <button type="button" className="control-button" onClick={() => void resetProgress()}>
            Reset Progress
          </button>
          <button type="button" className="control-button" onClick={clearSession}>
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
        <p className="subtitle">
          Player: {session.username} {session.guest ? '(guest)' : '(account)'}
        </p>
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
        <button type="button" className="control-button" onClick={() => void resetProgress()}>
          Reset Progress
        </button>
        <button type="button" className="control-button" onClick={clearSession}>
          Logout
        </button>
      </section>

      {message && <p className="status-text">{message}</p>}
      {gameWon && <p className="status-text success">You win.</p>}
      {gameLost && <p className="status-text error">Better luck next puzzle.</p>}
    </main>
  );
}
