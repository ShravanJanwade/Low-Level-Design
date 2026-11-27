package movieticketbooking.model;

import java.util.Objects;

/** A film: its title and its running time in minutes. */
public record Movie(String title, int minutes) {
    public Movie {
        Objects.requireNonNull(title, "title");
        if (title.isBlank()) {
            throw new IllegalArgumentException("A movie needs a title");
        }
        if (minutes <= 0) {
            throw new IllegalArgumentException("A movie runs for at least a minute, got " + minutes);
        }
    }
}
