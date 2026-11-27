package snakegame.model;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** The snake's body: a deque of cells from head to tail, and a set of the same cells for one-step lookups. */
public final class Snake {
    private final Deque<Position> body = new ArrayDeque<>(); // head first, tail last
    private final Set<Position> cells = new HashSet<>(); // always the same cells as body

    public Snake(Position start) {
        Objects.requireNonNull(start, "start");
        body.addFirst(start);
        cells.add(start);
    }

    public Position head() {
        return body.getFirst();
    }

    public Position tail() {
        return body.getLast();
    }

    public int length() {
        return body.size();
    }

    /** Whether any part of the snake is on this cell, in constant time. */
    public boolean occupies(Position cell) {
        return cells.contains(cell);
    }

    /** Moves the head onto {@code next}. The tail follows unless the snake is growing. */
    public void advance(Position next, boolean growing) {
        Objects.requireNonNull(next, "next");
        if (!growing) {
            cells.remove(body.removeLast());
        }
        body.addFirst(next);
        cells.add(next);
    }

    /** The cells from head to tail. */
    public List<Position> cells() {
        return List.copyOf(body);
    }
}
