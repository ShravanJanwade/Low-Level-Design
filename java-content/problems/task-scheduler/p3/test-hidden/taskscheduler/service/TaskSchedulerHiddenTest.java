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
import taskscheduler.exception.TaskNotFoundException;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;

@DisplayName("TaskScheduler: one-off tasks, hidden cases")
class TaskSchedulerHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("a task with no delay runs at the next runDue")
    void zeroDelay() {
        scheduler.schedule("now", record("now"), Priority.NORMAL, Duration.ZERO);

        assertEquals(1, scheduler.runDue());
        assertEquals(List.of("now"), ran);
    }

    @Test
    @DisplayName("a task due exactly now runs")
    void dueExactlyNow() {
        scheduler.schedule("on-time", record("on-time"), Priority.NORMAL, Duration.ofMinutes(5));
        clock.advance(Duration.ofMinutes(5));

        assertEquals(1, scheduler.runDue());
    }

    @Test
    @DisplayName("runDue with nothing due runs nothing and returns 0")
    void nothingDue() {
        scheduler.schedule("later", record("later"), Priority.HIGH, Duration.ofMinutes(1));

        assertEquals(0, scheduler.runDue());
        assertEquals(List.of(), ran);
    }

    @Test
    @DisplayName("a task sees itself RUNNING while it runs")
    void runningWhileItRuns() {
        List<TaskStatus> seen = new ArrayList<>();
        String[] id = new String[1];
        id[0] = scheduler.schedule("look", () -> seen.add(scheduler.status(id[0])), Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();

        assertEquals(List.of(TaskStatus.RUNNING), seen);
    }

    @Test
    @DisplayName("a task scheduled while runDue is running waits for the next call, even with no delay")
    void scheduledDuringRunDue() {
        scheduler.schedule("parent", () -> {
            ran.add("parent");
            scheduler.schedule("child", record("child"), Priority.HIGH, Duration.ZERO);
        }, Priority.NORMAL, Duration.ZERO);

        assertEquals(1, scheduler.runDue());
        assertEquals(List.of("parent"), ran);

        assertEquals(1, scheduler.runDue());
        assertEquals(List.of("parent", "child"), ran);
    }

    @Test
    @DisplayName("an overdue task runs before a later one of the same priority")
    void overdueFirst() {
        scheduler.schedule("ten", record("ten"), Priority.NORMAL, Duration.ofMinutes(10));
        scheduler.schedule("two", record("two"), Priority.NORMAL, Duration.ofMinutes(2));
        clock.advance(Duration.ofMinutes(30));

        scheduler.runDue();

        assertEquals(List.of("two", "ten"), ran);
    }

    @Test
    @DisplayName("priority beats due time among tasks that are both due")
    void priorityBeatsDueTime() {
        scheduler.schedule("early-low", record("early-low"), Priority.LOW, Duration.ofMinutes(1));
        scheduler.schedule("late-high", record("late-high"), Priority.HIGH, Duration.ofMinutes(9));
        clock.advance(Duration.ofMinutes(10));

        scheduler.runDue();

        assertEquals(List.of("late-high", "early-low"), ran);
    }

    @Test
    @DisplayName("nextDueTime is empty when nothing is waiting")
    void nextDueTimeEmpty() {
        assertEquals(Optional.empty(), scheduler.nextDueTime());

        scheduler.schedule("now", record("now"), Priority.NORMAL, Duration.ZERO);
        scheduler.runDue();

        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a failed task does not stop later calls to runDue")
    void failureDoesNotStopLaterRuns() {
        scheduler.schedule("broken", () -> {
            throw new IllegalStateException("boom");
        }, Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("later", record("later"), Priority.NORMAL, Duration.ofMinutes(1));

        scheduler.runDue();
        clock.advance(Duration.ofMinutes(1));
        scheduler.runDue();

        assertEquals(List.of("later"), ran);
    }

    @Test
    @DisplayName("a negative delay is rejected")
    void negativeDelay() {
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.schedule("past", record("past"), Priority.NORMAL, Duration.ofSeconds(-1)));
    }

    @Test
    @DisplayName("a blank name is rejected")
    void blankName() {
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.schedule("  ", record("x"), Priority.NORMAL, Duration.ZERO));
    }

    @Test
    @DisplayName("null arguments fail fast with NullPointerException")
    void nulls() {
        assertThrows(NullPointerException.class, () -> scheduler.schedule(null, record("x"), Priority.NORMAL, Duration.ZERO));
        assertThrows(NullPointerException.class, () -> scheduler.schedule("x", null, Priority.NORMAL, Duration.ZERO));
        assertThrows(NullPointerException.class, () -> scheduler.schedule("x", record("x"), null, Duration.ZERO));
        assertThrows(NullPointerException.class, () -> scheduler.schedule("x", record("x"), Priority.NORMAL, null));
        assertEquals(Optional.empty(), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("an unknown id throws TaskNotFoundException")
    void unknownId() {
        assertThrows(TaskNotFoundException.class, () -> scheduler.status("T99"));
    }

    @Test
    @DisplayName("a rejected task uses no id, so the next task still gets T1")
    void rejectedTaskUsesNoId() {
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.schedule("", record("x"), Priority.NORMAL, Duration.ZERO));

        assertEquals("T1", scheduler.schedule("ok", record("ok"), Priority.NORMAL, Duration.ZERO));
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
