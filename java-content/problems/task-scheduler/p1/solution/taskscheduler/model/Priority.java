package taskscheduler.model;

/** How urgent a task is. When several tasks are due together, the higher priority runs first. */
public enum Priority {
    LOW,
    NORMAL,
    HIGH
}
