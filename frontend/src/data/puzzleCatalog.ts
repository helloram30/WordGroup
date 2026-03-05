import { PuzzleResponse } from '../types/game';

function createPuzzle(puzzleId: string, groups: PuzzleResponse['groups']): PuzzleResponse {
  return {
    puzzleId,
    groups,
    words: groups.flatMap((group) => group.words)
  };
}

export const PUZZLE_CATALOG: PuzzleResponse[] = [
  createPuzzle('puzzle-1', [
    { difficulty: 'VERY_EASY', category: 'Colors', words: ['RED', 'BLUE', 'GREEN', 'YELLOW'] },
    { difficulty: 'EASY', category: 'Farm Animals', words: ['COW', 'PIG', 'GOAT', 'SHEEP'] },
    { difficulty: 'MEDIUM', category: 'Parts of a Book', words: ['COVER', 'SPINE', 'PAGE', 'INDEX'] },
    { difficulty: 'TRICKY', category: "Words Starting with 'SUN'", words: ['SUNRISE', 'SUNSET', 'SUNLIGHT', 'SUNFLOWER'] }
  ]),
  createPuzzle('puzzle-2', [
    { difficulty: 'VERY_EASY', category: 'Days Abbreviations', words: ['MON', 'TUE', 'WED', 'THU'] },
    { difficulty: 'EASY', category: 'Kitchen Tools', words: ['WHISK', 'SPATULA', 'LADLE', 'TONGS'] },
    { difficulty: 'MEDIUM', category: 'Computer Storage Terms', words: ['FILE', 'FOLDER', 'DRIVE', 'BACKUP'] },
    { difficulty: 'TRICKY', category: "Can Follow 'HEAD'", words: ['LIGHT', 'PHONES', 'LINE', 'BOARD'] }
  ]),
  createPuzzle('puzzle-3', [
    { difficulty: 'VERY_EASY', category: 'Weather Words', words: ['RAIN', 'SNOW', 'WIND', 'FOG'] },
    { difficulty: 'EASY', category: 'School Supplies', words: ['PEN', 'ERASER', 'RULER', 'MARKER'] },
    { difficulty: 'MEDIUM', category: 'Map Features', words: ['LEGEND', 'SCALE', 'COMPASS', 'GRID'] },
    { difficulty: 'TRICKY', category: "Words Ending in 'LINE'", words: ['AIRLINE', 'OUTLINE', 'BASELINE', 'DEADLINE'] }
  ]),
  createPuzzle('puzzle-4', [
    { difficulty: 'VERY_EASY', category: 'Fruits', words: ['APPLE', 'PEAR', 'GRAPE', 'ORANGE'] },
    { difficulty: 'EASY', category: 'Sports Gear', words: ['HELMET', 'GLOVE', 'BAT', 'NET'] },
    { difficulty: 'MEDIUM', category: 'Email Terms', words: ['INBOX', 'DRAFT', 'ATTACHMENT', 'SUBJECT'] },
    { difficulty: 'TRICKY', category: "Can Follow 'STAR'", words: ['FISH', 'DUST', 'LIGHT', 'SHIP'] }
  ]),
  createPuzzle('puzzle-5', [
    { difficulty: 'VERY_EASY', category: 'Body Parts', words: ['HAND', 'KNEE', 'ELBOW', 'ANKLE'] },
    { difficulty: 'EASY', category: 'Baking Ingredients', words: ['FLOUR', 'SUGAR', 'YEAST', 'BUTTER'] },
    { difficulty: 'MEDIUM', category: 'Music Notation', words: ['TEMPO', 'STAFF', 'CLEF', 'NOTE'] },
    { difficulty: 'TRICKY', category: "Words with Double 'OO'", words: ['SPOON', 'BALLOON', 'BROOK', 'BEDROOM'] }
  ]),
  createPuzzle('puzzle-6', [
    { difficulty: 'VERY_EASY', category: 'Sea Creatures', words: ['SHARK', 'WHALE', 'CRAB', 'SEAL'] },
    { difficulty: 'EASY', category: 'Office Items', words: ['STAPLER', 'CLIP', 'BINDER', 'CALENDAR'] },
    { difficulty: 'MEDIUM', category: 'Road Signs', words: ['YIELD', 'MERGE', 'DETOUR', 'EXIT'] },
    { difficulty: 'TRICKY', category: "Can Precede 'ROOM'", words: ['CLASS', 'NEWS', 'SHOW', 'LEG'] }
  ]),
  createPuzzle('puzzle-7', [
    { difficulty: 'VERY_EASY', category: 'Drinks', words: ['WATER', 'JUICE', 'TEA', 'MILK'] },
    { difficulty: 'EASY', category: 'Garden Words', words: ['SOIL', 'SEED', 'RAKE', 'HOSE'] },
    { difficulty: 'MEDIUM', category: 'Theater Terms', words: ['STAGE', 'SCRIPT', 'CAST', 'REHEARSAL'] },
    { difficulty: 'TRICKY', category: "Words Containing 'KEY'", words: ['MONKEY', 'KEYBOARD', 'DONKEY', 'TURKEY'] }
  ]),
  createPuzzle('puzzle-8', [
    { difficulty: 'VERY_EASY', category: 'Vehicles', words: ['CAR', 'TRUCK', 'BUS', 'TRAIN'] },
    { difficulty: 'EASY', category: 'Bathroom Items', words: ['SOAP', 'TOWEL', 'SHAMPOO', 'BRUSH'] },
    { difficulty: 'MEDIUM', category: 'Photo Terms', words: ['LENS', 'FLASH', 'FRAME', 'FILTER'] },
    { difficulty: 'TRICKY', category: "Can Follow 'TOOTH'", words: ['PASTE', 'FAIRY', 'PICK', 'ACHE'] }
  ])
];
