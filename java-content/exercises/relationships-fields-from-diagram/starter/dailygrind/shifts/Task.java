package dailygrind.shifts;

import java.util.Objects;

/** A job to do during one shift. Only a Shift creates tasks, so the constructor is package-private. */
public final class Task {
    private final String description;

    Task(String description) {
        this.description = Objects.requireNonNull(description, "description");
    }

    public String description() {
        return description;
    }
}
