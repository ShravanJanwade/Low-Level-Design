package tictactoe.model;

import java.util.Objects;

/** A player's name and the mark they place. Leave this file as it is. */
public record Player(String name, Mark mark) {
    public Player {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(mark, "mark");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A player needs a name");
        }
    }
}
