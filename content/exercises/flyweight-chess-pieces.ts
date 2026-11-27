import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('flyweight-chess-pieces');

export const flyweightChessPiecesExercise: Exercise = {
  id: 'flyweight-chess-pieces',
  kind: 'refactor',
  title: 'Share piece data across a chess board',
  minutes: 15,
  openFirst: 'dailygrind/chess/Piece.java',
  lessonId: 'flyweight',
  brief: `The chess set in Daily Grind's games corner has 32 pieces, and every \`Piece\` loads and keeps its own 4,096-byte sprite. A teammate started a Flyweight refactor and stopped halfway: \`PieceType\` is written, \`PieceTypes\` is an empty factory, and \`Piece.type()\` still builds a fresh \`PieceType\` on every call, so nothing is shared. Finish it, all in \`dailygrind.chess\`:

- implement \`PieceTypes.of(kind, color)\` so it returns one cached \`PieceType\` per kind and color, creating it only on the first request, and \`size()\` so it returns how many it has created;
- make \`PieceType\`'s constructor package-private, so pieces can only get their type from the factory;
- change \`Piece\` to hold a \`PieceType\` and its square and nothing else, with the constructor \`Piece(PieceType type, String square)\`. \`movedTo\` keeps the same type, and \`describe()\` passes the square to \`type.describe(square)\`;
- make \`Board.standard()\` create one \`PieceTypes\` and build all 32 pieces through it.

Leave \`Kind\`, \`Color\` and \`Sprites\` unchanged. When you are done, \`Main\` prints that 32 pieces use 12 \`PieceType\` objects.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.chess.Main',
  hints: [
    'Start with the factory. A map from the key to a `PieceType` is the cache, and `computeIfAbsent` builds a type only when the key is missing. Two enums make a natural key: an `EnumMap<Color, Map<Kind, PieceType>>`, or one map keyed by both.',
    'In `Piece`, replace the `kind`, `color` and `sprite` fields with one `private final PieceType type` field, change the constructor to `Piece(PieceType type, String square)`, and return `type` from `type()`. `movedTo(target)` becomes `new Piece(type, target)`.',
    'In `Board.standard()`, create `PieceTypes types = new PieceTypes();` before the loop and build each piece with `new Piece(types.of(Kind.PAWN, Color.WHITE), file + "2")`. Finally, remove `public` from the `PieceType` constructor and run the design checks.',
  ],
  solutionNotes: `Every pawn of one color looks the same, so its kind, color and sprite are intrinsic state, and they now live in one \`PieceType\` that \`PieceTypes\` creates once and caches. Each \`Piece\` keeps only its square, the extrinsic state, and passes it in when it describes itself. A full board needs 12 types for 32 pieces, so 12 sprites are loaded instead of 32, and a server running a thousand games would still need only 12.

Making the constructor package-private turns the factory from a convention into a rule: code outside the package cannot create an unshared copy. The design checks confirm the shape: \`PieceType\` has only final fields, \`Piece\` holds a \`PieceType\` and no sprite, and nothing but \`PieceTypes\` calls the \`PieceType\` constructor. Moving a piece makes a new \`Piece\` with the same type, which is cheap because the heavy part is shared.`,
  testLessons: {
    'dailygrind.chess.ChessPiecesTest': 'flyweight',
    'dailygrind.chess.ChessPiecesHiddenTest': 'flyweight',
    'dailygrind.chess.FlyweightDesignTest': 'flyweight',
  },
};

export default flyweightChessPiecesExercise;
