package taskscheduler.model;

import java.time.Instant;
import java.util.Objects;
import taskscheduler.strategy.Trigger;

/**
 * One scheduled task: what to run, how urgent it is, when it may start next, and how it went. The
 * scheduler calls every method that changes it while holding the scheduler's lock.
 */
public final class ScheduledTask {
    private final long sequence;
    private final String name;
    private final Task task;
    private final Priority priority;
    private final Trigger trigger;
    private Instant dueAt;
    private TaskStatus status = TaskStatus.SCHEDULED;
    private int attempts;
    private int failuresInARow;
    private Thread runner; // the thread running it, only while RUNNING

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

    public int attempts() {
        return attempts;
    }

    public Thread runner() {
        return runner;
    }

    /** Starts an attempt on this thread, unless the task was cancelled while it waited for one. */
    public boolean start(Thread thread) {
        if (status != TaskStatus.SCHEDULED) {
            return false;
        }
        status = TaskStatus.RUNNING;
        runner = thread;
        attempts++;
        return true;
    }

    /** Ends the attempt; false when the task was cancelled meanwhile, so nothing may follow it. */
    public boolean endAttempt() {
        runner = null;
        return status != TaskStatus.CANCELLED;
    }

    /** Counts one more failure in a row and returns the count. */
    public int recordFailure() {
        return ++failuresInARow;
    }

    public void markSucceeded() {
        status = TaskStatus.SUCCEEDED;
    }

    public void markFailed() {
        status = TaskStatus.FAILED;
    }

    public void markCancelled() {
        status = TaskStatus.CANCELLED;
    }

    /** Waits for the next run of a recurring task, with a clean record of failures. */
    public void scheduleNextRun(Instant next) {
        failuresInARow = 0;
        waitUntil(next);
    }

    /** Waits for another attempt at the same run, keeping the count of failures in a row. */
    public void scheduleRetry(Instant retryAt) {
        waitUntil(retryAt);
    }

    private void waitUntil(Instant when) {
        dueAt = Objects.requireNonNull(when, "when");
        status = TaskStatus.SCHEDULED;
    }
}
