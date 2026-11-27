package taskmanager.command;

import java.util.Objects;
import taskmanager.model.Task;
import taskmanager.store.TaskStore;

/** Adds a new task to the store; undoing removes it again, and redoing brings back the same task. */
public final class CreateTaskCommand implements TaskCommand {
    private final TaskStore store;
    private final Task task;

    public CreateTaskCommand(TaskStore store, Task task) {
        this.store = Objects.requireNonNull(store, "store");
        this.task = Objects.requireNonNull(task, "task");
    }

    @Override
    public void execute() {
        store.put(task);
    }

    @Override
    public void undo() {
        store.remove(task.id());
    }

    @Override
    public String description() {
        return "created " + task.id() + " \"" + task.title() + "\"";
    }
}
