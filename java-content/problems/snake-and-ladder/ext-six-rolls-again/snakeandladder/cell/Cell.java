package snakeandladder.cell;

/** A special cell: it decides where a token that lands on it ends up. Snakes and ladders are two kinds. Leave this file as it is. */
@FunctionalInterface
public interface Cell {
    /** The cell a token ends up on after landing here, on this cell's own position. */
    int destination(int landedOn);
}
