interface WordTileProps {
  word: string;
  selected: boolean;
  disabled: boolean;
  onClick: (word: string) => void;
}

export function WordTile({ word, selected, disabled, onClick }: WordTileProps) {
  return (
    <button
      type="button"
      className={`word-tile ${selected ? 'selected' : ''}`}
      disabled={disabled}
      onClick={() => onClick(word)}
    >
      {word}
    </button>
  );
}
