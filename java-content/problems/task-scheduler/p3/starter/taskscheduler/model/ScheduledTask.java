package taskscheduler.model;

import java.time.Instant;
import java.util.Objects;
import taskscheduler.strategy.Trigger;

/** One scheduled task: what to run, how urgent it is, when it is due next, and how it went. */
public final class ScheduledTask {
    private final long sequence;
    private final String name;
    private final Task task;
    private final Priority priority;
    private final Trigger trigger;
    private Instant dueAt;
    private TaskStatus status = TaskStatus.SCHEDULED;

    public ScheduledTask(long sequence, String name, Task task, Priority priority, Trigger trigger, Instant dueAt) {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A task needs a name");
        }
        this.sequence = sequence;
        this.name = name;
        this.task = Objects.requireNonNull(task, "task");
        this.priority = Objects.requireNonNull(priority, "priority");
        this.trigger = Objects.requireNonNull(trigger, "trigger");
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

    public Trigger trigger() {
        return trigger;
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

    /** Waits again, for the next run. Call only while the task is out of the delay queue. */
    public void rescheduleFor(Instant next) {
        dueAt = Objects.requireNonNull(next, "next");
        status = TaskStatus.SCHEDULED;
    }
}
