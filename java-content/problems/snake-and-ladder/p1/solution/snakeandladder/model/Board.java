package snakeandladder.model;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** The classic board of 100 cells, with snakes that slide a token down and ladders that carry it up. */
public final class Board {
    private static final int CELLS = 100;

    private final Map<Integer, Integer> jumpEndByStart = new HashMap<>();

    /** Snakes map each head to its tail, and ladders map each bottom to its top. */
    public Board(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders) {
        Objects.requireNonNull(snakes, "snakes").forEach((head, tail) -> {
            if (tail >= head) {
                throw new IllegalArgumentException("A snake must go down, but " + head + " leads to " + tail);
            }
            addJump(head, tail);
        });
        Objects.requireNonNull(ladders, "ladders").forEach((bottom, top) -> {
            if (top <= bottom) {
                throw new IllegalArgumentException("A ladder must go up, but " + bottom + " leads to " + top);
            }
            addJump(bottom, top);
        });
    }

    /** The number of the last cell, which wins. */
    public int size() {
        return CELLS;
    }

    /** Where a token that lands on this cell ends up: a snake's tail, a ladder's top, or the same cell. */
    public int destinationFrom(int landedOn) {
        return jumpEndByStart.getOrDefault(landedOn, landedOn);
    }

    private void addJump(int start, int end) {
        if (start < 1 || start >= CELLS) {
            throw new IllegalArgumentException("A snake or ladder must start between 1 and " + (CELLS - 1) + ", got " + start);
        }
        if (end < 1 || end > CELLS) {
            throw new IllegalArgumentException("A snake or ladder must end between 1 and " + CELLS + ", got " + end);
        }
        if (jumpEndByStart.putIfAbsent(start, end) != null) {
            throw new IllegalArgumentException("Cell " + start + " already has a snake or a ladder");
        }
    }
}
