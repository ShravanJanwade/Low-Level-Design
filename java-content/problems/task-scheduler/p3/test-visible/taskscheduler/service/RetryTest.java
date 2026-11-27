package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.ExponentialBackoff;
import taskscheduler.strategy.RetryPolicy;

@DisplayName("TaskScheduler: retries")
class RetryTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    /** Three attempts at most: the first, then retries after 1 and 2 minutes. */
    private static RetryPolicy threeTries() {
        return new ExponentialBackoff(3, Duration.ofMinutes(1), Duration.ofHours(1));
    }

    private final ManualClock clock = new ManualClock(NINE_AM);

    @Test
    @DisplayName("a failed task is retried after the delay its retry policy gives")
    void retriedAfterTheDelay() {
        RetryPolicy fiveMinutes = (failures, failure) -> Optional.of(Duration.ofMinutes(5));
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, fiveMinutes);
        String id = scheduler.schedule("sync-orders", failsTimes(1), Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();
        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(5))), scheduler.nextDueTime());

        assertEquals(0, runDueAfter(scheduler, 4));
        assertEquals(1, runDueAfter(scheduler, 1));
        assertEquals(TaskStatus.SUCCEEDED, scheduler.status(id));
    }

    @Test
    @DisplayName("exponential backoff doubles the wait after each failure")
    void backoffDoubles() {
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run,
                new ExponentialBackoff(4, Duration.ofMinutes(1), Duration.ofHours(1)));
        scheduler.schedule("sync-orders", failsTimes(10), Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(1))), scheduler.nextDueTime());
        runDueAfter(scheduler, 1);
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(3))), scheduler.nextDueTime());
        runDueAfter(scheduler, 2);
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(7))), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a task that keeps failing is marked FAILED once its retries run out")
    void retriesRunOut() {
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, threeTries());
        String id = scheduler.schedule("print-menu", failsTimes(10), Priority.LOW, Duration.ZERO);

        scheduler.runDue();
        runDueAfter(scheduler, 1);
        runDueAfter(scheduler, 2);

        assertEquals(TaskStatus.FAILED, scheduler.status(id));
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("attempts counts every start of a task, retries included")
    void attemptsCountsRetries() {
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, threeTries());
        String failing = scheduler.schedule("print-menu", failsTimes(10), Priority.LOW, Duration.ZERO);
        String later = scheduler.schedule("restock", failsTimes(0), Priority.LOW, Duration.ofHours(5));

        scheduler.runDue();
        runDueAfter(scheduler, 1);
        runDueAfter(scheduler, 2);

        assertEquals(3, scheduler.attempts(failing));
        assertEquals(0, scheduler.attempts(later));
    }

    @Test
    @DisplayName("a recurring task's failed run is retried, and the task stays on its grid")
    void recurringRetryKeepsTheGrid() {
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, threeTries());
        String id = scheduler.scheduleRecurring("check-fridge", failsTimes(1), Priority.NORMAL, Duration.ZERO,
                Duration.ofMinutes(10));

        scheduler.runDue();
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(1))), scheduler.nextDueTime(), "the retry");
        runDueAfter(scheduler, 1);

        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(10))), scheduler.nextDueTime(), "back on the grid");
        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));
    }

    private int runDueAfter(TaskScheduler scheduler, int minutes) {
        clock.advance(Duration.ofMinutes(minutes));
        return scheduler.runDue();
    }

    /** A task that throws on its first {@code failures} attempts and succeeds after that. */
    private static Task failsTimes(int failures) {
        AtomicInteger calls = new AtomicInteger();
        return () -> {
            if (calls.incrementAndGet() <= failures) {
                throw new IllegalStateException("failure " + calls.get());
            }
        };
    }
}
