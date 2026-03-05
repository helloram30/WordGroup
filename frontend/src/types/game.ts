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
