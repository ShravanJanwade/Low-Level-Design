package taskmanager.spec;

import java.util.Objects;
import taskmanager.model.Task;

/** A rule a task either meets or not. Small rules combine into bigger ones with and, or and not. */
@FunctionalInterface
public interface TaskSpec {
    boolean isSatisfiedBy(Task task);

    /** A rule met only when this rule and the other are both met. */
    default TaskSpec and(TaskSpec other) {
        Objects.requireNonNull(other, "other");
        return task -> isSatisfiedBy(task) && other.isSatisfiedBy(task);
    }

    /** A rule met when this rule, the other, or both are met. */
    default TaskSpec or(TaskSpec other) {
        Objects.requireNonNull(other, "other");
        return task -> isSatisfiedBy(task) || other.isSatisfiedBy(task);
    }

    /** A rule met exactly when this one is not. */
    default TaskSpec not() {
        return task -> !isSatisfiedBy(task);
    }
}
