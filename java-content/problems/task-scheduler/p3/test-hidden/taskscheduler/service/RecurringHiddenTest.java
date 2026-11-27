package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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

@DisplayName("TaskScheduler: recurring tasks, hidden cases")
class RecurringHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Duration TEN_MINUTES = Duration.ofMinutes(10);

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("a late run keeps the task on its grid")
    void keepsTheGrid() {
        scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);
        scheduler.runDue();

        clock.advance(Duration.ofMinutes(13));
        scheduler.runDue();

        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(20))), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a run that lands exactly on a later grid time still runs only once")
    void exactlyOnTheGrid() {
        scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);
        scheduler.runDue();
        clock.advance(Duration.ofMinutes(20));

        assertEquals(1, scheduler.runDue());
        assertEquals(0, scheduler.runDue());
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(30))), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a recurring task with no first delay runs at the next runDue")
    void noFirstDelay() {
        scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);

        assertEquals(1, scheduler.runDue());
    }

    @Test
    @DisplayName("a recurring task is never SUCCEEDED: it stays SCHEDULED between runs")
    void neverSucceeded() {
        String id = scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES);

        for (int run = 0; run < 3; run++) {
            scheduler.runDue();
            clock.advance(TEN_MINUTES);
        }

        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));
        assertEquals(3, ran.size());
    }

    @Test
    @DisplayName("recurring tasks share the T1, T2 numbering with one-off tasks")
    void sharedNumbering() {
        assertEquals("T1", scheduler.schedule("once", record("once"), Priority.NORMAL, Duration.ZERO));
        assertEquals("T2", scheduler.scheduleRecurring("again", record("again"), Priority.NORMAL, Duration.ZERO, TEN_MINUTES));
        assertEquals("T3", scheduler.schedule("once-more", record("once-more"), Priority.NORMAL, Duration.ZERO));
    }

    @Test
    @DisplayName("a zero or negative period is rejected, and uses no id")
    void badPeriod() {
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, Duration.ZERO));
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, Duration.ofMinutes(-1)));

        assertEquals("T1", scheduler.schedule("ok", record("ok"), Priority.NORMAL, Duration.ZERO));
    }

    @Test
    @DisplayName("a negative first delay is rejected")
    void negativeFirstDelay() {
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ofMinutes(-5), TEN_MINUTES));
    }

    @Test
    @DisplayName("a null period or first delay fails fast with NullPointerException")
    void nulls() {
        assertThrows(NullPointerException.class,
                () -> scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, Duration.ZERO, null));
        assertThrows(NullPointerException.class,
                () -> scheduler.scheduleRecurring("check", record("check"), Priority.NORMAL, null, TEN_MINUTES));
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
