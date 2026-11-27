package taskmanager.model;

import java.time.LocalDate;
import java.util.Objects;

/** What a person types when creating or editing a task: a title, a priority and a due date. */
public record TaskDetails(String title, Priority priority, LocalDate due) {
    public TaskDetails {
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(priority, "priority");
        Objects.requireNonNull(due, "due");
        if (title.isBlank()) {
            throw new IllegalArgumentException("A task needs a title");
        }
        title = title.strip();
    }
}
