package taskmanager.exception;

/** Thrown when an id does not belong to any task. */
public final class TaskNotFoundException extends RuntimeException {
    public TaskNotFoundException(String id) {
        super("No task has id " + id);
    }
}
