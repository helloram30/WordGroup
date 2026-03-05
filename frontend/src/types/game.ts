export type DifficultyLevel = 'VERY_EASY' | 'EASY' | 'MEDIUM' | 'TRICKY';

export interface WordGroup {
  difficulty: DifficultyLevel;
  category: string;
  words: string[];
}

export interface PuzzleResponse {
  puzzleId: string;
  groups: WordGroup[];
  words: string[];
}

export interface AuthResponse {
  token: string;
  username: string;
  guest: boolean;
  guestId?: string | null;
}

export interface GoogleLoginStatus {
  enabled: boolean;
}

export interface SessionState {
  token: string;
  username: string;
  guest: boolean;
  guestId?: string | null;
}
