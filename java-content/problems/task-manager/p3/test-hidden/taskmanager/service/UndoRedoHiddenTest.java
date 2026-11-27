package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;
import taskmanager.spec.TaskSpecs;

@DisplayName("TaskManager undo, redo and log, part 3, hidden cases")
class UndoRedoHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final LocalDate DUE = LocalDate.parse("2026-03-05");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskManager tasks = new TaskManager(clock);

    @Test
    @DisplayName("undo after complete reopens the task")
    void undoComplete() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.complete(task.id());

        tasks.undo();

        assertEquals(TaskStatus.OPEN, tasks.find(task.id()).orElseThrow().status());
    }

    @Test
    @DisplayName("undo after tag removes the tag, and undo after untag puts it back")
    void undoTagAndUntag() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.tag(task.id(), "errand");
        tasks.untag(task.id(), "errand");

        tasks.undo();
        assertEquals(Set.of("errand"), tasks.find(task.id()).orElseThrow().tags());
        tasks.undo();
        assertEquals(Set.of(), tasks.find(task.id()).orElseThrow().tags());
    }

    @Test
    @DisplayName("undo and redo walk back and forward in last-in, first-out order")
    void lastInFirstOut() {
        Task task = tasks.create(details("v1"));
        tasks.update(task.id(), details("v2"));
        tasks.update(task.id(), details("v3"));

        tasks.undo();
        assertEquals("v2", tasks.find(task.id()).orElseThrow().title());
        tasks.undo();
        assertEquals("v1", tasks.find(task.id()).orElseThrow().title());
        tasks.redo();
        assertEquals("v2", tasks.find(task.id()).orElseThrow().title());
        tasks.redo();
        assertEquals("v3", tasks.find(task.id()).orElseThrow().title());
    }

    @Test
    @DisplayName("redo of an undone create brings the same task back, in its place")
    void redoCreate() {
        Task first = tasks.create(details("Buy oat milk"));
        Task second = tasks.create(details("Renew passport"));
        tasks.undo();

        tasks.redo();

        assertEquals(List.of(first, second), tasks.all());
    }

    @Test
    @DisplayName("ids are never reused, even after a create is undone")
    void idsNeverReused() {
        tasks.create(details("Buy oat milk"));
        tasks.undo();

        Task next = tasks.create(details("Renew passport"));

        assertEquals("T2", next.id());
    }

    @Test
    @DisplayName("a change that changes nothing is not logged and cannot be undone")
    void noOpNotRecorded() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.tag(task.id(), "errand");

        tasks.tag(task.id(), "ERRAND");
        tasks.untag(task.id(), "home");
        tasks.update(task.id(), details("Buy oat milk"));

        assertEquals(2, tasks.activityLog().size());
        tasks.undo();
        assertEquals(Set.of(), tasks.find(task.id()).orElseThrow().tags());
    }

    @Test
    @DisplayName("a refused change is not logged")
    void refusedNotLogged() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.complete(task.id());

        assertThrows(IllegalStateException.class, () -> tasks.complete(task.id()));

        assertEquals(2, tasks.activityLog().size());
    }

    @Test
    @DisplayName("redo with nothing to redo throws IllegalStateException")
    void nothingToRedo() {
        tasks.create(details("Buy oat milk"));

        assertThrows(IllegalStateException.class, tasks::redo);
    }

    @Test
    @DisplayName("undo puts back the time of the last change too")
    void undoRestoresUpdatedAt() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofMinutes(5));
        tasks.tag(task.id(), "errand");
        clock.advance(Duration.ofMinutes(5));

        tasks.undo();

        assertEquals(NINE_AM, tasks.find(task.id()).orElseThrow().updatedAt());
    }

    @Test
    @DisplayName("the activity log cannot be changed from outside")
    void logIsReadOnly() {
        tasks.create(details("Buy oat milk"));

        List<ActivityEntry> log = tasks.activityLog();

        assertThrows(UnsupportedOperationException.class, () -> log.add(new ActivityEntry(NINE_AM, "forged")));
        assertEquals(1, tasks.activityLog().size());
    }

    @Test
    @DisplayName("a search sees the tasks as they are after an undo")
    void searchAfterUndo() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.tag(task.id(), "errand");
        tasks.undo();

        assertEquals(List.of(), tasks.search(TaskSpecs.hasTag("errand")));
        assertFalse(tasks.search(TaskSpecs.anyTask()).isEmpty());
    }

    private static TaskDetails details(String title) {
        return new TaskDetails(title, Priority.MEDIUM, DUE);
    }
}
