package chess.model;

import java.util.List;
import java.util.stream.Stream;

/** One step across the board: so many files to the right and ranks up, negative for left or down. */
public record Step(int files, int ranks) {
    /** Along a rank or a file, as a rook moves. */
    public static final List<Step> STRAIGHT =
            List.of(new Step(1, 0), new Step(-1, 0), new Step(0, 1), new Step(0, -1));
    /** Along a diagonal, as a bishop moves. */
    public static final List<Step> DIAGONAL =
            List.of(new Step(1, 1), new Step(1, -1), new Step(-1, 1), new Step(-1, -1));
    /** Every direction, as a queen or a king moves. */
    public static final List<Step> ALL_AROUND = Stream.concat(STRAIGHT.stream(), DIAGONAL.stream()).toList();
    /** The eight L-shaped jumps of a knight. */
    public static final List<Step> KNIGHT_JUMPS = List.of(
            new Step(1, 2), new Step(2, 1), new Step(2, -1), new Step(1, -2),
            new Step(-1, -2), new Step(-2, -1), new Step(-2, 1), new Step(-1, 2));
}
