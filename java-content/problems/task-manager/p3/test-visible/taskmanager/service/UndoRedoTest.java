package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;

@DisplayName("TaskManager undo, redo and log, part 3")
class UndoRedoTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final LocalDate DUE = LocalDate.parse("2026-03-05");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskManager tasks = new TaskManager(clock);

    @Test
    @DisplayName("undo after a create removes the task")
    void undoCreate() {
        Task task = tasks.create(details("Buy oat milk", Priority.LOW));

        tasks.undo();

        assertEquals(Optional.empty(), tasks.find(task.id()));
        assertEquals(List.of(), tasks.all());
    }

    @Test
    @DisplayName("undo after an update puts the previous version back exactly")
    void undoUpdate() {
        Task original = tasks.create(details("Buy oat milk", Priority.LOW));
        clock.advance(Duration.ofMinutes(5));
        tasks.update(original.id(), details("Buy oat milk and bread", Priority.HIGH));

        tasks.undo();

        assertEquals(original, tasks.find(original.id()).orElseThrow());
    }

    @Test
    @DisplayName("redo makes an undone change again")
    void redoUpdate() {
        Task original = tasks.create(details("Buy oat milk", Priority.LOW));
        Task updated = tasks.update(original.id(), details("Buy oat milk", Priority.HIGH));
        tasks.undo();

        tasks.redo();

        assertEquals(updated, tasks.find(original.id()).orElseThrow());
    }

    @Test
    @DisplayName("a new change after an undo clears what could be redone")
    void newChangeClearsRedo() {
        Task task = tasks.create(details("Buy oat milk", Priority.LOW));
        tasks.tag(task.id(), "errand");
        tasks.undo();

        tasks.tag(task.id(), "home");

        assertFalse(tasks.canRedo());
        assertThrows(IllegalStateException.class, tasks::redo);
    }

    @Test
    @DisplayName("undo with nothing to undo throws IllegalStateException")
    void nothingToUndo() {
        assertThrows(IllegalStateException.class, tasks::undo);
    }

    @Test
    @DisplayName("canUndo and canRedo say what is possible")
    void canUndoAndRedo() {
        assertFalse(tasks.canUndo());
        tasks.create(details("Buy oat milk", Priority.LOW));
        assertTrue(tasks.canUndo());
        assertFalse(tasks.canRedo());

        tasks.undo();

        assertFalse(tasks.canUndo());
        assertTrue(tasks.canRedo());
    }

    @Test
    @DisplayName("the activity log lists every change with the clock's time, oldest first")
    void logListsChanges() {
        Task task = tasks.create(details("Buy oat milk", Priority.LOW));
        clock.advance(Duration.ofMinutes(5));
        tasks.tag(task.id(), "Errand");
        tasks.update(task.id(), details("Buy oat milk", Priority.HIGH));
        tasks.untag(task.id(), "errand");
        clock.advance(Duration.ofMinutes(5));
        tasks.complete(task.id());

        assertEquals(
                List.of(
                        new ActivityEntry(NINE_AM, "created T1 \"Buy oat milk\""),
                        new ActivityEntry(NINE_AM.plusSeconds(300), "tagged T1 #errand"),
                        new ActivityEntry(NINE_AM.plusSeconds(300), "updated T1"),
                        new ActivityEntry(NINE_AM.plusSeconds(300), "untagged T1 #errand"),
                        new ActivityEntry(NINE_AM.plusSeconds(600), "completed T1")),
                tasks.activityLog());
    }

    @Test
    @DisplayName("the log records undo and redo too, at the time they happen")
    void logRecordsUndoAndRedo() {
        Task task = tasks.create(details("Buy oat milk", Priority.LOW));
        tasks.complete(task.id());
        clock.advance(Duration.ofMinutes(1));
        tasks.undo();
        clock.advance(Duration.ofMinutes(1));
        tasks.redo();

        List<ActivityEntry> log = tasks.activityLog();

        assertEquals(new ActivityEntry(NINE_AM.plusSeconds(60), "undid: completed T1"), log.get(2));
        assertEquals(new ActivityEntry(NINE_AM.plusSeconds(120), "redid: completed T1"), log.get(3));
    }

    private static TaskDetails details(String title, Priority priority) {
        return new TaskDetails(title, priority, DUE);
    }
}
