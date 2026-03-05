const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const AUTH_BASE_URL = 'https://identitytoolkit.googleapis.com/v1';
const TOKEN_BASE_URL = 'https://securetoken.googleapis.com/v1';

export interface AuthSession {
  localId: string;
  idToken: string;
  refreshToken: string;
  email: string | null;
  username: string;
  isAnonymous: boolean;
}

interface FirebaseAuthResponse {
  localId: string;
  idToken: string;
  refreshToken: string;
  email?: string;
}

interface RefreshResponse {
  user_id: string;
  id_token: string;
  refresh_token: string;
}

function normalizeUsernameFromEmail(email: string): string {
  if (email.endsWith('@wordgroup.local')) {
    return email.split('@')[0].toLowerCase();
  }
  return email.toLowerCase();
}

function buildSession(data: FirebaseAuthResponse, isAnonymous: boolean): AuthSession {
  const email = data.email ?? null;
  const username = email ? normalizeUsernameFromEmail(email) : `guest-${data.localId.slice(0, 6)}`;

  return {
    localId: data.localId,
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    email,
    username,
    isAnonymous
  };
}

async function postJson<T>(url: string, body: object): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Auth request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export async function registerWithUsername(username: string, password: string): Promise<AuthSession> {
  const email = `${username.toLowerCase()}@wordgroup.local`;
  const data = await postJson<FirebaseAuthResponse>(
    `${AUTH_BASE_URL}/accounts:signUp?key=${API_KEY}`,
    { email, password, returnSecureToken: true }
  );
  return buildSession(data, false);
}

export async function loginWithUsername(username: string, password: string): Promise<AuthSession> {
  const email = `${username.toLowerCase()}@wordgroup.local`;
  const data = await postJson<FirebaseAuthResponse>(
    `${AUTH_BASE_URL}/accounts:signInWithPassword?key=${API_KEY}`,
    { email, password, returnSecureToken: true }
  );
  return buildSession(data, false);
}

export async function loginAsGuest(): Promise<AuthSession> {
  const data = await postJson<FirebaseAuthResponse>(
    `${AUTH_BASE_URL}/accounts:signUp?key=${API_KEY}`,
    { returnSecureToken: true }
  );
  return buildSession(data, true);
}

export async function loginWithGoogleIdToken(idToken: string): Promise<AuthSession> {
  const data = await postJson<FirebaseAuthResponse>(
    `${AUTH_BASE_URL}/accounts:signInWithIdp?key=${API_KEY}`,
    {
      postBody: `id_token=${encodeURIComponent(idToken)}&providerId=google.com`,
      requestUri: window.location.origin,
      returnSecureToken: true,
      returnIdpCredential: true
    }
  );
  return buildSession(data, false);
}

export async function refreshAuthSession(session: AuthSession): Promise<AuthSession> {
  const response = await fetch(`${TOKEN_BASE_URL}/token?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`
  });

  if (!response.ok) {
    throw new Error('Failed to refresh authentication session');
  }

  const data = (await response.json()) as RefreshResponse;
  return {
    ...session,
    localId: data.user_id,
    idToken: data.id_token,
    refreshToken: data.refresh_token
  };
}
