package taskmanager.command;

import java.util.Objects;
import taskmanager.model.Task;
import taskmanager.store.TaskStore;

/**
 * Replaces one version of a task with the next. Tasks are immutable, so undo simply puts back the
 * version this command replaced: one class covers updates, tags and completion.
 */
public final class EditTaskCommand implements TaskCommand {
    private final TaskStore store;
    private final Task before;
    private final Task after;
    private final String description;

    public EditTaskCommand(TaskStore store, Task before, Task after, String description) {
        this.store = Objects.requireNonNull(store, "store");
        this.before = Objects.requireNonNull(before, "before");
        this.after = Objects.requireNonNull(after, "after");
        this.description = Objects.requireNonNull(description, "description");
        if (!before.id().equals(after.id())) {
            throw new IllegalArgumentException("An edit changes one task: " + before.id() + " is not " + after.id());
        }
    }

    @Override
    public void execute() {
        store.put(after);
    }

    @Override
    public void undo() {
        store.put(before);
    }

    @Override
    public String description() {
        return description;
    }
}
