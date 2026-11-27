package taskscheduler.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;

/** Runs tasks once they are due: a queue ordered by due time, and the most urgent due task first. */
public final class TaskScheduler {

    public TaskScheduler(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and set up an empty queue");
    }

    /** Schedules a task to run once, after the delay, and returns its id. */
    public String schedule(String name, Task task, Priority priority, Duration delay) {
        throw new UnsupportedOperationException("Part 1: queue the task for clock time + delay and return T1, T2, ...");
    }

    /** Runs every task that is due now, most urgent first, and returns how many ran. */
    public int runDue() {
        throw new UnsupportedOperationException("Part 1: run the due tasks, highest priority first");
    }

    public TaskStatus status(String id) {
        throw new UnsupportedOperationException("Part 1: return the task's status");
    }

    /** When the earliest waiting task is due, if any task is waiting. */
    public Optional<Instant> nextDueTime() {
        throw new UnsupportedOperationException("Part 1: return the due time of the earliest waiting task");
    }
}
