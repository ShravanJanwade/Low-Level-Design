package taskscheduler.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.PriorityQueue;
import taskscheduler.exception.TaskNotFoundException;
import taskscheduler.model.Priority;
import taskscheduler.model.ScheduledTask;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.FixedRateTrigger;
import taskscheduler.strategy.Trigger;

/** Runs tasks once they are due: a queue ordered by due time, and the most urgent due task first. */
public final class TaskScheduler {
    /** The delay queue's order: earliest due first, then the order tasks were scheduled in. */
    private static final Comparator<ScheduledTask> BY_DUE_TIME =
            Comparator.comparing(ScheduledTask::dueAt).thenComparingLong(ScheduledTask::sequence);
    /** The order due tasks run in: highest priority, then earliest due, then first scheduled. */
    private static final Comparator<ScheduledTask> RUN_ORDER =
            Comparator.comparing(ScheduledTask::priority, Comparator.reverseOrder()).thenComparing(BY_DUE_TIME);

    private final Clock clock;
    private final PriorityQueue<ScheduledTask> waiting = new PriorityQueue<>(BY_DUE_TIME);
    private final Map<String, ScheduledTask> byId = new HashMap<>();
    private long nextNumber = 1;

    public TaskScheduler(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Schedules a task to run once, after the delay, and returns its id. */
    public String schedule(String name, Task task, Priority priority, Duration delay) {
        return add(name, task, priority, dueAfter(delay), Trigger.once());
    }

    /** Schedules a task to run after firstDelay and then every period, and returns its id. */
    public String scheduleRecurring(String name, Task task, Priority priority, Duration firstDelay, Duration period) {
        Instant firstRun = dueAfter(firstDelay);
        return add(name, task, priority, firstRun, new FixedRateTrigger(firstRun, period));
    }

    /** Runs every task that is due now, most urgent first, and returns how many ran. */
    public int runDue() {
        List<ScheduledTask> due = takeDue();
        due.forEach(this::runOnce);
        return due.size();
    }

    public TaskStatus status(String id) {
        return find(id).status();
    }

    /** When the earliest waiting task is due, if any task is waiting. */
    public Optional<Instant> nextDueTime() {
        return Optional.ofNullable(waiting.peek()).map(ScheduledTask::dueAt);
    }

    private Instant dueAfter(Duration delay) {
        Objects.requireNonNull(delay, "delay");
        if (delay.isNegative()) {
            throw new IllegalArgumentException("A delay cannot be negative, got " + delay);
        }
        return clock.instant().plus(delay);
    }

    private String add(String name, Task task, Priority priority, Instant firstRun, Trigger trigger) {
        ScheduledTask scheduled = new ScheduledTask(nextNumber, name, task, priority, trigger, firstRun);
        nextNumber++;
        waiting.add(scheduled);
        byId.put(scheduled.id(), scheduled);
        return scheduled.id();
    }

    /** Takes every task due by now off the delay queue, in the order they should run. */
    private List<ScheduledTask> takeDue() {
        Instant now = clock.instant();
        List<ScheduledTask> due = new ArrayList<>();
        while (!waiting.isEmpty() && !waiting.peek().dueAt().isAfter(now)) {
            due.add(waiting.poll());
        }
        due.sort(RUN_ORDER);
        return due;
    }

    /** Runs the task, then asks its trigger whether and when it runs again. */
    private void runOnce(ScheduledTask scheduled) {
        scheduled.markRunning();
        try {
            scheduled.task().run();
        } catch (Exception failure) {
            scheduled.markFailed();
            return;
        }
        Optional<Instant> next = scheduled.trigger().nextRunAfter(clock.instant());
        if (next.isPresent()) {
            scheduled.rescheduleFor(next.get());
            waiting.add(scheduled);
        } else {
            scheduled.markSucceeded();
        }
    }

    private ScheduledTask find(String id) {
        ScheduledTask scheduled = byId.get(Objects.requireNonNull(id, "id"));
        if (scheduled == null) {
            throw new TaskNotFoundException(id);
        }
        return scheduled;
    }
}
