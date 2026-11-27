package taskmanager;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The tasks in one project. It keeps its list private, so every task goes through add. */
public final class TaskList {
    private final List<Task> tasks = new ArrayList<>();

    public void add(Task task) {
        Objects.requireNonNull(task, "task");
        if (task.title().isBlank()) {
            throw new IllegalArgumentException("A task needs a title");
        }
        if (tasks.stream().anyMatch(t -> t.id() == task.id())) {
            throw new IllegalArgumentException("Duplicate task id " + task.id());
        }
        tasks.add(task);
    }

    /** A copy of the tasks, so callers can read them but not change them. */
    public List<Task> all() {
        return List.copyOf(tasks);
    }
}
