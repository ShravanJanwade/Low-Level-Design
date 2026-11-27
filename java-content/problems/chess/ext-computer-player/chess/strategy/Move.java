package chess.strategy;

import java.util.Objects;

/** A move as two squares, such as e2 to e4, chosen by a computer player. */
public record Move(String from, String to) {
    public Move {
        Objects.requireNonNull(from, "from");
        Objects.requireNonNull(to, "to");
    }
}
