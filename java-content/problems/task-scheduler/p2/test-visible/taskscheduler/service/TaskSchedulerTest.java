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

@DisplayName("TaskScheduler: one-off tasks")
class TaskSchedulerTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskScheduler scheduler = new TaskScheduler(clock);
    private final List<String> ran = new ArrayList<>();

    @Test
    @DisplayName("a task runs once its delay has passed, and not before")
    void runsWhenDue() {
        scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ofMinutes(10));

        clock.advance(Duration.ofMinutes(9));
        scheduler.runDue();
        assertEquals(List.of(), ran);

        clock.advance(Duration.ofMinutes(1));
        scheduler.runDue();
        assertEquals(List.of("bake"), ran);
    }

    @Test
    @DisplayName("ids are T1, T2 and so on, in the order tasks are scheduled")
    void ids() {
        assertEquals("T1", scheduler.schedule("a", record("a"), Priority.LOW, Duration.ZERO));
        assertEquals("T2", scheduler.schedule("b", record("b"), Priority.HIGH, Duration.ZERO));
    }

    @Test
    @DisplayName("tasks that are due together run highest priority first")
    void priorityFirst() {
        scheduler.schedule("low", record("low"), Priority.LOW, Duration.ZERO);
        scheduler.schedule("high", record("high"), Priority.HIGH, Duration.ZERO);
        scheduler.schedule("normal", record("normal"), Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();

        assertEquals(List.of("high", "normal", "low"), ran);
    }

    @Test
    @DisplayName("tasks of equal priority run earliest due first, then in the order they were scheduled")
    void dueTimeThenOrder() {
        scheduler.schedule("later", record("later"), Priority.NORMAL, Duration.ofMinutes(5));
        scheduler.schedule("first", record("first"), Priority.NORMAL, Duration.ofMinutes(1));
        scheduler.schedule("second", record("second"), Priority.NORMAL, Duration.ofMinutes(1));
        clock.advance(Duration.ofMinutes(5));

        scheduler.runDue();

        assertEquals(List.of("first", "second", "later"), ran);
    }

    @Test
    @DisplayName("a task that throws is marked FAILED, and the tasks after it still run")
    void failureIsContained() {
        String broken = scheduler.schedule("broken", () -> {
            throw new IllegalStateException("printer offline");
        }, Priority.HIGH, Duration.ZERO);
        String fine = scheduler.schedule("fine", record("fine"), Priority.LOW, Duration.ZERO);

        scheduler.runDue();

        assertEquals(TaskStatus.FAILED, scheduler.status(broken));
        assertEquals(TaskStatus.SUCCEEDED, scheduler.status(fine));
        assertEquals(List.of("fine"), ran);
    }

    @Test
    @DisplayName("a task is SCHEDULED until it runs, and SUCCEEDED after")
    void statusLifecycle() {
        String id = scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ofMinutes(10));
        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));

        clock.advance(Duration.ofMinutes(10));
        scheduler.runDue();

        assertEquals(TaskStatus.SUCCEEDED, scheduler.status(id));
    }

    @Test
    @DisplayName("runDue returns how many tasks it ran")
    void runDueCounts() {
        scheduler.schedule("a", record("a"), Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("b", record("b"), Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("later", record("later"), Priority.NORMAL, Duration.ofHours(1));

        assertEquals(2, scheduler.runDue());
    }

    @Test
    @DisplayName("nextDueTime is the due time of the earliest waiting task")
    void nextDueTime() {
        scheduler.schedule("later", record("later"), Priority.HIGH, Duration.ofMinutes(30));
        scheduler.schedule("sooner", record("sooner"), Priority.LOW, Duration.ofMinutes(15));

        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(15))), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a one-off task runs only once")
    void runsOnce() {
        scheduler.schedule("bake", record("bake"), Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();
        clock.advance(Duration.ofHours(1));
        scheduler.runDue();

        assertEquals(List.of("bake"), ran);
    }

    private Task record(String name) {
        return () -> ran.add(name);
    }
}
