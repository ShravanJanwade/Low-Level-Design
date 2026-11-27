package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.RetryPolicy;

@DisplayName("TaskScheduler: retries, hidden cases")
class RetryHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);

    private final ManualClock clock = new ManualClock(NINE_AM);

    @Test
    @DisplayName("the retry policy sees each failure and how many came in a row, counting again after a success")
    void policySeesFailuresInARow() {
        List<String> asked = new ArrayList<>();
        RetryPolicy recording = (failures, failure) -> {
            asked.add(failures + " " + failure.getMessage());
            return Optional.of(ONE_MINUTE);
        };
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, recording);
        AtomicInteger calls = new AtomicInteger();
        scheduler.scheduleRecurring("check-fridge", () -> {
            int call = calls.incrementAndGet();
            if (call != 3) {
                throw new IllegalStateException("call " + call);
            }
        }, Priority.NORMAL, Duration.ZERO, Duration.ofMinutes(10));

        scheduler.runDue();
        runDueAfter(scheduler, 1);
        runDueAfter(scheduler, 1);
        runDueAfter(scheduler, 8);

        assertEquals(List.of("1 call 1", "2 call 2", "1 call 4"), asked);
    }

    @Test
    @DisplayName("the old constructor never retries: the first failure is final")
    void oldConstructorNeverRetries() {
        TaskScheduler scheduler = new TaskScheduler(clock);
        String id = scheduler.schedule("broken", () -> {
            throw new IllegalStateException("boom");
        }, Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();

        assertEquals(TaskStatus.FAILED, scheduler.status(id));
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a retry waits its turn: tasks due earlier still run first")
    void retryWaitsItsTurn() {
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, (failures, failure) -> Optional.of(ONE_MINUTE));
        List<String> ran = new ArrayList<>();
        AtomicInteger calls = new AtomicInteger();
        scheduler.schedule("flaky", () -> {
            ran.add("flaky");
            if (calls.incrementAndGet() == 1) {
                throw new IllegalStateException("once");
            }
        }, Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("steady", () -> ran.add("steady"), Priority.NORMAL, Duration.ofSeconds(30));
        scheduler.runDue();

        runDueAfter(scheduler, 1);

        assertEquals(List.of("flaky", "steady", "flaky"), ran);
    }

    @Test
    @DisplayName("the new constructor refuses a null executor or retry policy")
    void nullCollaborators() {
        assertThrows(NullPointerException.class, () -> new TaskScheduler(clock, null, RetryPolicy.never()));
        assertThrows(NullPointerException.class, () -> new TaskScheduler(clock, Runnable::run, null));
    }

    private void runDueAfter(TaskScheduler scheduler, int minutes) {
        clock.advance(Duration.ofMinutes(minutes));
        scheduler.runDue();
    }
}
