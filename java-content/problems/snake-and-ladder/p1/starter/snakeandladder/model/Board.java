package snakeandladder.model;

import java.util.Map;

/** The classic board of 100 cells, with snakes that slide a token down and ladders that carry it up. */
public final class Board {

    /** Snakes map each head to its tail, and ladders map each bottom to its top. */
    public Board(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders) {
        throw new UnsupportedOperationException("Part 1: check the snakes and ladders and remember them");
    }

    /** The number of the last cell, which wins. */
    public int size() {
        throw new UnsupportedOperationException("Part 1: the classic board has 100 cells");
    }

    /** Where a token that lands on this cell ends up: a snake's tail, a ladder's top, or the same cell. */
    public int destinationFrom(int landedOn) {
        throw new UnsupportedOperationException("Part 1: follow the snake or ladder on this cell, if there is one");
    }
}
