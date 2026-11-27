package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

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

@DisplayName("TaskScheduler: recurring tasks")
class RecurringTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Duration TEN_MINUTES = Duration.ofMinutes(10);

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("a recurring task runs at its first due time and then every period")
    void runsEveryPeriod() {
        scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ofMinutes(5), TEN_MINUTES);

        runDueAfter(5);
        assertEquals(1, ran.size());
        runDueAfter(10);
        assertEquals(2, ran.size());
        runDueAfter(9);
        assertEquals(2, ran.size(), "not due until 09:25");
        runDueAfter(1);
        assertEquals(3, ran.size());
    }

    @Test
    @DisplayName("runDue runs a recurring task at most once, skipping the runs it missed")
    void skipsMissedRuns() {
        scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);
        scheduler.runDue();

        runDueAfter(35);

        assertEquals(2, ran.size(), "09:10, 09:20 and 09:30 were missed: one run makes up for them");
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(40))), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("after a run, a recurring task is SCHEDULED again for its next time")
    void scheduledAgain() {
        String id = scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);

        scheduler.runDue();

        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));
        assertEquals(Optional.of(NINE_AM.plus(TEN_MINUTES)), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a recurring task that throws stops recurring and is marked FAILED")
    void failureStopsRecurrence() {
        String id = scheduler.scheduleRecurring("broken", () -> {
            ran.add("broken");
            throw new IllegalStateException("sensor offline");
        }, Priority.NORMAL, Duration.ZERO, TEN_MINUTES);

        scheduler.runDue();
        runDueAfter(10);

        assertEquals(List.of("broken"), ran);
        assertEquals(TaskStatus.FAILED, scheduler.status(id));
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("recurring and one-off tasks that are due together still run by priority")
    void mixedByPriority() {
        scheduler.scheduleRecurring("check", record("check"), Priority.LOW, Duration.ZERO, TEN_MINUTES);
        scheduler.schedule("bake", record("bake"), Priority.HIGH, Duration.ofMinutes(10));
        scheduler.runDue();
        ran.clear();

        runDueAfter(10);

        assertEquals(List.of("bake", "check"), ran);
    }

    private void runDueAfter(int minutes) {
        clock.advance(Duration.ofMinutes(minutes));
        scheduler.runDue();
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
