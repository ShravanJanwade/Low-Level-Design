package taskscheduler.exception;

/** Thrown for a task id that the scheduler never handed out. */
public final class TaskNotFoundException extends RuntimeException {
    public TaskNotFoundException(String id) {
        super("No task with id " + id);
    }
}
