package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.exception.TaskNotFoundException;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;

@DisplayName("TaskScheduler: cancelling, hidden cases")
class CancelHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("cancelling an unknown id throws TaskNotFoundException")
    void unknownId() {
        assertThrows(TaskNotFoundException.class, () -> scheduler.cancel("T7"));
    }

    @Test
    @DisplayName("cancelling twice returns false the second time")
    void cancelTwice() {
        String id = scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ofMinutes(5));

        assertTrue(scheduler.cancel(id));
        assertFalse(scheduler.cancel(id));
    }

    @Test
    @DisplayName("a FAILED task cannot be cancelled")
    void failedStaysFailed() {
        String id = scheduler.schedule("broken", () -> {
            throw new IllegalStateException("boom");
        }, Priority.NORMAL, Duration.ZERO);
        scheduler.runDue();

        assertFalse(scheduler.cancel(id));
        assertEquals(TaskStatus.FAILED, scheduler.status(id));
    }

    @Test
    @DisplayName("a task cancelled before it ran has made no attempts")
    void noAttempts() {
        String id = scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ZERO);

        scheduler.cancel(id);
        scheduler.runDue();

        assertEquals(0, scheduler.attempts(id));
    }

    @Test
    @DisplayName("cancelling one task leaves the others alone")
    void othersStillRun() {
        String doomed = scheduler.schedule("doomed", record("doomed"), Priority.HIGH, Duration.ZERO);
        scheduler.schedule("kept", record("kept"), Priority.LOW, Duration.ZERO);

        scheduler.cancel(doomed);

        assertEquals(1, scheduler.runDue());
        assertEquals(List.of("kept"), ran);
    }

    @Test
    @DisplayName("nextDueTime skips a cancelled task")
    void nextDueTimeSkipsCancelled() {
        String soon = scheduler.schedule("soon", record("soon"), Priority.NORMAL, Duration.ofMinutes(5));
        scheduler.schedule("later", record("later"), Priority.NORMAL, Duration.ofMinutes(20));

        scheduler.cancel(soon);

        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(20))), scheduler.nextDueTime());
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
