import { WordGroup } from '../types/game';

interface SolvedGroupCardProps {
  group: WordGroup;
}

const difficultyLabel: Record<WordGroup['difficulty'], string> = {
  VERY_EASY: 'Very Easy',
  EASY: 'Easy',
  MEDIUM: 'Medium',
  TRICKY: 'Tricky'
};

export function SolvedGroupCard({ group }: SolvedGroupCardProps) {
  return (
    <section className={`solved-group ${group.difficulty.toLowerCase()}`}>
      <p className="solved-group-title">{group.category}</p>
      <p className="solved-group-subtitle">{difficultyLabel[group.difficulty]}</p>
      <p className="solved-group-words">{group.words.join(' • ')}</p>
    </section>
  );
}
