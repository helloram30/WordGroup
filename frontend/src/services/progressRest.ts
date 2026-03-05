import { AuthSession } from './firebaseAuthRest';

const DATABASE_URL = import.meta.env.VITE_FIREBASE_DATABASE_URL;

interface ProgressRecord {
  solvedPuzzleIds?: string[];
}

function progressUrl(userId: string, idToken: string): string {
  return `${DATABASE_URL}/playerProgress/${userId}.json?auth=${encodeURIComponent(idToken)}`;
}

export async function fetchSolvedPuzzleIds(session: AuthSession): Promise<Set<string>> {
  const response = await fetch(progressUrl(session.localId, session.idToken));
  if (response.status === 401 || response.status === 403) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!response.ok) {
    throw new Error(`Could not load progress (${response.status})`);
  }

  const data = (await response.json()) as ProgressRecord | null;
  return new Set(Array.isArray(data?.solvedPuzzleIds) ? data.solvedPuzzleIds : []);
}

export async function saveSolvedPuzzleIds(session: AuthSession, solvedPuzzleIds: Set<string>): Promise<void> {
  const response = await fetch(progressUrl(session.localId, session.idToken), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      solvedPuzzleIds: Array.from(solvedPuzzleIds),
      updatedAt: Date.now()
    })
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!response.ok) {
    throw new Error(`Could not save progress (${response.status})`);
  }
}
