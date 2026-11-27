package taskmanager.spec;

import taskmanager.model.Task;

/** A rule a task either meets or not. Small rules combine into bigger ones with and, or and not. */
@FunctionalInterface
public interface TaskSpec {
    boolean isSatisfiedBy(Task task);

    /** A rule met only when this rule and the other are both met. */
    default TaskSpec and(TaskSpec other) {
        throw new UnsupportedOperationException("Part 2: a rule that both this and other must meet");
    }

    /** A rule met when this rule, the other, or both are met. */
    default TaskSpec or(TaskSpec other) {
        throw new UnsupportedOperationException("Part 2: a rule that this or other must meet");
    }

    /** A rule met exactly when this one is not. */
    default TaskSpec not() {
        throw new UnsupportedOperationException("Part 2: the opposite of this rule");
    }
}
