package snakeandladder.model;

import java.util.Objects;

/**
 * One turn: who rolled what, where they started, the cell the roll reached, and where they ended up after any
 * snake or ladder. A wasted roll leaves landedOn and to equal to from. Leave this file as it is.
 */
public record Move(String player, int roll, int from, int landedOn, int to) {
    public Move {
        Objects.requireNonNull(player, "player");
    }

    /** True when a special cell moved the token after it landed. */
    public boolean jumped() {
        return to != landedOn;
    }
}
