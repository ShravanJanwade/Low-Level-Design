package taskmanager.store;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import taskmanager.model.Task;

/** The current version of every task, by id, in the order the tasks were created. In memory only. */
public final class TaskStore {
    private final Map<String, Task> byId = new LinkedHashMap<>();

    /** Adds the task, or replaces the older version of it in place. */
    public void put(Task task) {
        Objects.requireNonNull(task, "task");
        byId.put(task.id(), task);
    }

    public void remove(String id) {
        byId.remove(id);
    }

    public Optional<Task> find(String id) {
        return Optional.ofNullable(byId.get(id));
    }

    /** Every task, oldest first. */
    public List<Task> all() {
        return List.copyOf(byId.values());
    }
}
