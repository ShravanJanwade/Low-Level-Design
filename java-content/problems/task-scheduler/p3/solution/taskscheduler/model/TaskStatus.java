package taskscheduler.model;

/** Where a task is in its life: waiting for its time, running, or done one way or the other. */
public enum TaskStatus {
    SCHEDULED,
    RUNNING,
    SUCCEEDED,
    FAILED,
    CANCELLED
}
