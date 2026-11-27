package taskmanager.sort;

import java.util.Comparator;
import taskmanager.model.Task;

/** The orders a search can sort by. Each is a Comparator, so they combine with thenComparing. */
public final class TaskOrder {
    private TaskOrder() {}

    /** The earliest due date first. */
    public static Comparator<Task> byDueDate() {
        throw new UnsupportedOperationException("Part 2: earliest due date first");
    }

    /** HIGH first, then MEDIUM, then LOW. */
    public static Comparator<Task> byPriority() {
        throw new UnsupportedOperationException("Part 2: highest priority first");
    }

    /** Titles from A to Z, ignoring case. */
    public static Comparator<Task> byTitle() {
        throw new UnsupportedOperationException("Part 2: titles A to Z, ignoring case");
    }

    /** The most recently changed task first. */
    public static Comparator<Task> byLastUpdated() {
        throw new UnsupportedOperationException("Part 2: newest change first");
    }
}
