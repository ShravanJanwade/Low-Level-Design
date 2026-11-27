package taskmanager.sort;

import java.util.Comparator;
import taskmanager.model.Task;

/** The orders a search can sort by. Each is a Comparator, so they combine with thenComparing. */
public final class TaskOrder {
    private TaskOrder() {}

    /** The earliest due date first. */
    public static Comparator<Task> byDueDate() {
        return Comparator.comparing(Task::due);
    }

    /** HIGH first, then MEDIUM, then LOW. */
    public static Comparator<Task> byPriority() {
        return Comparator.comparing(Task::priority).reversed();
    }

    /** Titles from A to Z, ignoring case. */
    public static Comparator<Task> byTitle() {
        return Comparator.comparing(Task::title, String.CASE_INSENSITIVE_ORDER);
    }

    /** The most recently changed task first. */
    public static Comparator<Task> byLastUpdated() {
        return Comparator.comparing(Task::updatedAt).reversed();
    }
}
