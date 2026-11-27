package taskmanager.model;

import java.time.Instant;
import java.util.Objects;

/** One line of the activity log: when something happened, and what. Leave this file as it is. */
public record ActivityEntry(Instant at, String description) {
    public ActivityEntry {
        Objects.requireNonNull(at, "at");
        Objects.requireNonNull(description, "description");
    }
}
