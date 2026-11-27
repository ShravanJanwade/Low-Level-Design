package movieticketbooking.model;

import java.time.LocalDateTime;
import java.util.Objects;

/** One showing of a movie on a screen, starting at the cinema's local time. */
public record Show(String id, Movie movie, Screen screen, LocalDateTime startTime) {
    public Show {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(movie, "movie");
        Objects.requireNonNull(screen, "screen");
        Objects.requireNonNull(startTime, "startTime");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A show needs an id");
        }
    }
}
