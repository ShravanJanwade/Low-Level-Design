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
import java.util.concurrent.Executor;
import taskscheduler.exception.TaskNotFoundException;
import taskscheduler.model.Priority;
import taskscheduler.model.ScheduledTask;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.FixedRateTrigger;
import taskscheduler.strategy.RetryPolicy;
import taskscheduler.strategy.Trigger;

/**
 * Runs tasks once they are due on an executor's threads: due tasks go out most urgent first,
 * failures are retried as the retry policy says, and any task can be cancelled. Thread-safe.
 */
public final class TaskScheduler {
    private static final Comparator<ScheduledTask> BY_DUE_TIME =
            Comparator.comparing(ScheduledTask::dueAt).thenComparingLong(ScheduledTask::sequence);
    private static final Comparator<ScheduledTask> RUN_ORDER =
            Comparator.comparing(ScheduledTask::priority, Comparator.reverseOrder()).thenComparing(BY_DUE_TIME);

    private final Object lock = new Object();
    private final Clock clock;
    private final Executor executor;
    private final RetryPolicy retries;
    private final PriorityQueue<ScheduledTask> waiting = new PriorityQueue<>(BY_DUE_TIME); // guarded by lock
    private final Map<String, ScheduledTask> byId = new HashMap<>(); // guarded by lock
    private long nextNumber = 1; // guarded by lock

    /** Runs each task inside runDue, on the caller's thread, and never retries. */
    public TaskScheduler(Clock clock) {
        this(clock, Runnable::run, RetryPolicy.never());
    }

    public TaskScheduler(Clock clock, Executor executor, RetryPolicy retries) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.executor = Objects.requireNonNull(executor, "executor");
        this.retries = Objects.requireNonNull(retries, "retries");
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

    /** Schedules a task whose times come from any trigger: its first run is the trigger's first time after now. */
    public String scheduleWith(String name, Task task, Priority priority, Trigger trigger) {
        Objects.requireNonNull(trigger, "trigger");
        Instant firstRun = trigger.nextRunAfter(clock.instant())
                .orElseThrow(() -> new IllegalArgumentException("This trigger never fires"));
        return add(name, task, priority, firstRun, trigger);
    }

    /** Hands every task that is due now to the executor, most urgent first, and returns how many. */
    public int runDue() {
        List<ScheduledTask> due = takeDue();
        for (ScheduledTask scheduled : due) {
            executor.execute(() -> runAttempt(scheduled));
        }
        return due.size();
    }

    /** Stops a task for good: a waiting one never runs, a running one is interrupted. False once done. */
    public boolean cancel(String id) {
        synchronized (lock) {
            ScheduledTask scheduled = find(id);
            if (scheduled.status() == TaskStatus.SCHEDULED) {
                waiting.remove(scheduled);
                scheduled.markCancelled();
                return true;
            }
            if (scheduled.status() == TaskStatus.RUNNING) {
                scheduled.markCancelled();
                scheduled.runner().interrupt();
                return true;
            }
            return false;
        }
    }

    public TaskStatus status(String id) {
        synchronized (lock) {
            return find(id).status();
        }
    }

    /** How many times the task has started, counting retries and every run of a recurring task. */
    public int attempts(String id) {
        synchronized (lock) {
            return find(id).attempts();
        }
    }

    /** When the earliest waiting task is due, if any task is waiting. */
    public Optional<Instant> nextDueTime() {
        synchronized (lock) {
            return Optional.ofNullable(waiting.peek()).map(ScheduledTask::dueAt);
        }
    }

    private Instant dueAfter(Duration delay) {
        Objects.requireNonNull(delay, "delay");
        if (delay.isNegative()) {
            throw new IllegalArgumentException("A delay cannot be negative, got " + delay);
        }
        return clock.instant().plus(delay);
    }

    private String add(String name, Task task, Priority priority, Instant firstRun, Trigger trigger) {
        synchronized (lock) {
            ScheduledTask scheduled = new ScheduledTask(nextNumber, name, task, priority, trigger, firstRun);
            nextNumber++;
            waiting.add(scheduled);
            byId.put(scheduled.id(), scheduled);
            return scheduled.id();
        }
    }

    /** Takes every task due by now off the delay queue, in the order they should run. */
    private List<ScheduledTask> takeDue() {
        synchronized (lock) {
            Instant now = clock.instant();
            List<ScheduledTask> due = new ArrayList<>();
            while (!waiting.isEmpty() && !waiting.peek().dueAt().isAfter(now)) {
                due.add(waiting.poll());
            }
            due.sort(RUN_ORDER);
            return due;
        }
    }

    /** One attempt, on whichever thread the executor chose. The task itself runs outside the lock. */
    private void runAttempt(ScheduledTask scheduled) {
        synchronized (lock) {
            if (!scheduled.start(Thread.currentThread())) {
                return; // cancelled while it waited for a thread
            }
        }
        try {
            scheduled.task().run();
        } catch (Exception failure) {
            afterFailure(scheduled, failure);
            return;
        }
        afterSuccess(scheduled);
    }

    /** A recurring task's next run is queued only now, when this run has ended, so runs never overlap. */
    private void afterSuccess(ScheduledTask scheduled) {
        synchronized (lock) {
            if (!endAttempt(scheduled)) {
                return;
            }
            Optional<Instant> next = scheduled.trigger().nextRunAfter(clock.instant());
            if (next.isPresent()) {
                scheduled.scheduleNextRun(next.get());
                waiting.add(scheduled);
            } else {
                scheduled.markSucceeded();
            }
        }
    }

    /** Asks the retry policy without holding the lock, then checks again that nobody cancelled the task. */
    private void afterFailure(ScheduledTask scheduled, Exception failure) {
        int failures;
        synchronized (lock) {
            if (scheduled.status() == TaskStatus.CANCELLED) {
                endAttempt(scheduled);
                return;
            }
            failures = scheduled.recordFailure();
        }
        Optional<Duration> wait = retries.delayBeforeRetry(failures, failure);
        synchronized (lock) {
            if (!endAttempt(scheduled)) {
                return;
            }
            if (wait.isPresent()) {
                scheduled.scheduleRetry(clock.instant().plus(wait.get()));
                waiting.add(scheduled);
            } else {
                scheduled.markFailed();
            }
        }
    }

    /** Ends an attempt; when cancel interrupted it, clears that interrupt and returns false. Lock held. */
    private static boolean endAttempt(ScheduledTask scheduled) {
        if (scheduled.endAttempt()) {
            return true;
        }
        Thread.interrupted();
        return false;
    }

    private ScheduledTask find(String id) {
        ScheduledTask scheduled = byId.get(Objects.requireNonNull(id, "id"));
        if (scheduled == null) {
            throw new TaskNotFoundException(id);
        }
        return scheduled;
    }
}
