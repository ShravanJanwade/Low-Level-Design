package taskmanager.spec;

import java.time.LocalDate;
import java.util.Locale;
import java.util.Objects;
import taskmanager.model.Priority;
import taskmanager.model.TaskStatus;

/** The basic rules a search can use. Combine them with and, or and not. */
public final class TaskSpecs {
    private TaskSpecs() {}

    /** Every task. */
    public static TaskSpec anyTask() {
        return task -> true;
    }

    /** Tasks with this tag, compared trimmed and in lower case. */
    public static TaskSpec hasTag(String tag) {
        Objects.requireNonNull(tag, "tag");
        String name = tag.strip().toLowerCase(Locale.ROOT);
        return task -> task.tags().contains(name);
    }

    public static TaskSpec hasStatus(TaskStatus status) {
        Objects.requireNonNull(status, "status");
        return task -> task.status() == status;
    }

    /** Tasks of this priority or higher. */
    public static TaskSpec priorityAtLeast(Priority priority) {
        Objects.requireNonNull(priority, "priority");
        return task -> task.priority().compareTo(priority) >= 0;
    }

    /** Tasks due strictly before the date. */
    public static TaskSpec dueBefore(LocalDate date) {
        Objects.requireNonNull(date, "date");
        return task -> task.due().isBefore(date);
    }

    /** Open tasks due before the given day. */
    public static TaskSpec overdueOn(LocalDate today) {
        return hasStatus(TaskStatus.OPEN).and(dueBefore(today));
    }

    /** Tasks whose title contains the text, ignoring case. */
    public static TaskSpec titleContains(String text) {
        Objects.requireNonNull(text, "text");
        String needle = text.toLowerCase(Locale.ROOT);
        return task -> task.title().toLowerCase(Locale.ROOT).contains(needle);
    }
}
