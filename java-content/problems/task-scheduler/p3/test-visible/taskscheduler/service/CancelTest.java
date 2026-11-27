package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;

@DisplayName("TaskScheduler: cancelling")
class CancelTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("a cancelled task never runs and is marked CANCELLED")
    void cancelledNeverRuns() {
        String id = scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ofMinutes(10));

        assertTrue(scheduler.cancel(id));
        clock.advance(Duration.ofMinutes(10));

        assertEquals(0, scheduler.runDue());
        assertEquals(List.of(), ran);
        assertEquals(TaskStatus.CANCELLED, scheduler.status(id));
    }

    @Test
    @DisplayName("cancel returns false for a task that has already finished")
    void finishedTaskStaysFinished() {
        String id = scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ZERO);
        scheduler.runDue();

        assertFalse(scheduler.cancel(id));
        assertEquals(TaskStatus.SUCCEEDED, scheduler.status(id));
    }

    @Test
    @DisplayName("cancelling a recurring task stops its future runs")
    void stopsRecurring() {
        String id = scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, ONE_MINUTE);
        scheduler.runDue();

        assertTrue(scheduler.cancel(id));
        clock.advance(ONE_MINUTE);

        assertEquals(0, scheduler.runDue());
        assertEquals(List.of("check"), ran);
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("cancelling a task that waits for a retry stops the retry")
    void stopsARetry() {
        TaskScheduler retrying = new TaskScheduler(clock, Runnable::run, (failures, failure) -> Optional.of(ONE_MINUTE));
        String id = retrying.schedule("sync", () -> {
            throw new IllegalStateException("offline");
        }, Priority.NORMAL, Duration.ZERO);
        retrying.runDue();

        assertTrue(retrying.cancel(id));
        clock.advance(ONE_MINUTE);

        assertEquals(0, retrying.runDue());
        assertEquals(1, retrying.attempts(id));
        assertEquals(TaskStatus.CANCELLED, retrying.status(id));
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
