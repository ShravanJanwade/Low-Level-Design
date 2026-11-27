package taskscheduler.model;

import java.time.Instant;
import java.util.Objects;

/** One scheduled task: what to run, how urgent it is, when it is due, and how it went. */
public final class ScheduledTask {
    private final long sequence;
    private final String name;
    private final Task task;
    private final Priority priority;
    private final Instant dueAt;
    private TaskStatus status = TaskStatus.SCHEDULED;

    public ScheduledTask(long sequence, String name, Task task, Priority priority, Instant dueAt) {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A task needs a name");
        }
        this.sequence = sequence;
        this.name = name;
        this.task = Objects.requireNonNull(task, "task");
        this.priority = Objects.requireNonNull(priority, "priority");
        this.dueAt = Objects.requireNonNull(dueAt, "dueAt");
    }

    /** T1, T2 and so on: the order in which tasks were scheduled. */
    public String id() {
        return "T" + sequence;
    }

    public long sequence() {
        return sequence;
    }

    public String name() {
        return name;
    }

    public Task task() {
        return task;
    }

    public Priority priority() {
        return priority;
    }

    public Instant dueAt() {
        return dueAt;
    }

    public TaskStatus status() {
        return status;
    }

    public void markRunning() {
        status = TaskStatus.RUNNING;
    }

    public void markSucceeded() {
        status = TaskStatus.SUCCEEDED;
    }

    public void markFailed() {
        status = TaskStatus.FAILED;
    }
}
