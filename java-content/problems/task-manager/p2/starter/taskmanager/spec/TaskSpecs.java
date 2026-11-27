package taskmanager.spec;

import java.time.LocalDate;
import taskmanager.model.Priority;
import taskmanager.model.TaskStatus;

/** The basic rules a search can use. Combine them with and, or and not. */
public final class TaskSpecs {
    private TaskSpecs() {}

    /** Every task. */
    public static TaskSpec anyTask() {
        throw new UnsupportedOperationException("Part 2: a rule every task meets");
    }

    /** Tasks with this tag, compared trimmed and in lower case. */
    public static TaskSpec hasTag(String tag) {
        throw new UnsupportedOperationException("Part 2: tasks that carry the tag");
    }

    public static TaskSpec hasStatus(TaskStatus status) {
        throw new UnsupportedOperationException("Part 2: tasks with this status");
    }

    /** Tasks of this priority or higher. */
    public static TaskSpec priorityAtLeast(Priority priority) {
        throw new UnsupportedOperationException("Part 2: tasks at this priority or above");
    }

    /** Tasks due strictly before the date. */
    public static TaskSpec dueBefore(LocalDate date) {
        throw new UnsupportedOperationException("Part 2: tasks due before the date");
    }

    /** Open tasks due before the given day. */
    public static TaskSpec overdueOn(LocalDate today) {
        throw new UnsupportedOperationException("Part 2: open tasks due before today");
    }

    /** Tasks whose title contains the text, ignoring case. */
    public static TaskSpec titleContains(String text) {
        throw new UnsupportedOperationException("Part 2: tasks whose title contains the text");
    }
}
