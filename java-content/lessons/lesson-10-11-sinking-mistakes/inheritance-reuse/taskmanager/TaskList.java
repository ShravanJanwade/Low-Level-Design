package taskmanager;

import java.util.ArrayList;

/** The tasks in one project. It extends ArrayList to reuse its storage, and checks each task in add. */
public class TaskList extends ArrayList<Task> {
    @Override
    public boolean add(Task task) {
        if (task.title().isBlank()) {
            throw new IllegalArgumentException("A task needs a title");
        }
        if (stream().anyMatch(t -> t.id() == task.id())) {
            throw new IllegalArgumentException("Duplicate task id " + task.id());
        }
        return super.add(task);
    }
}
