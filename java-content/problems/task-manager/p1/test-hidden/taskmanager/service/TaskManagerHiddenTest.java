package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.exception.TaskNotFoundException;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;

@DisplayName("TaskManager, part 1, hidden cases")
class TaskManagerHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final LocalDate DUE = LocalDate.parse("2026-03-05");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskManager tasks = new TaskManager(clock);

    @Test
    @DisplayName("tagging a task with a tag it already has changes nothing")
    void tagTwice() {
        Task task = tasks.create(details("Buy oat milk"));
        Task tagged = tasks.tag(task.id(), "errand");
        clock.advance(Duration.ofMinutes(5));

        Task again = tasks.tag(task.id(), "Errand");

        assertEquals(tagged, again);
        assertEquals(NINE_AM, tasks.find(task.id()).orElseThrow().updatedAt());
    }

    @Test
    @DisplayName("untagging a tag the task does not have changes nothing")
    void untagMissingTag() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofMinutes(5));

        Task same = tasks.untag(task.id(), "home");

        assertEquals(task, same);
    }

    @Test
    @DisplayName("an update with the same details changes nothing")
    void updateWithSameDetails() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofMinutes(5));

        Task same = tasks.update(task.id(), details("Buy oat milk"));

        assertEquals(NINE_AM, same.updatedAt());
    }

    @Test
    @DisplayName("completing a task that is already done throws IllegalStateException and changes nothing")
    void completeTwice() {
        Task task = tasks.create(details("Buy oat milk"));
        Task done = tasks.complete(task.id());
        clock.advance(Duration.ofMinutes(5));

        assertThrows(IllegalStateException.class, () -> tasks.complete(task.id()));
        assertEquals(done, tasks.find(task.id()).orElseThrow());
    }

    @Test
    @DisplayName("a blank tag is refused with IllegalArgumentException")
    void blankTag() {
        Task task = tasks.create(details("Buy oat milk"));

        assertThrows(IllegalArgumentException.class, () -> tasks.tag(task.id(), "   "));
    }

    @Test
    @DisplayName("update, untag and complete on an unknown id throw TaskNotFoundException")
    void unknownIds() {
        assertThrows(TaskNotFoundException.class, () -> tasks.update("T9", details("Anything")));
        assertThrows(TaskNotFoundException.class, () -> tasks.untag("T9", "home"));
        assertThrows(TaskNotFoundException.class, () -> tasks.complete("T9"));
    }

    @Test
    @DisplayName("find returns empty for an id that was never issued")
    void findUnknown() {
        tasks.create(details("Buy oat milk"));

        assertEquals(Optional.empty(), tasks.find("T2"));
    }

    @Test
    @DisplayName("edits keep a task's id, creation time and status")
    void editsKeepIdentity() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofMinutes(5));

        Task edited = tasks.tag(tasks.update(task.id(), details("Buy bread")).id(), "errand");

        assertEquals(task.id(), edited.id());
        assertEquals(NINE_AM, edited.createdAt());
        assertEquals(TaskStatus.OPEN, edited.status());
    }

    @Test
    @DisplayName("a done task can still be retitled and tagged")
    void doneTasksCanBeEdited() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.complete(task.id());

        Task edited = tasks.tag(tasks.update(task.id(), details("Bought oat milk")).id(), "errand");

        assertEquals(TaskStatus.DONE, edited.status());
        assertEquals("Bought oat milk", edited.title());
    }

    @Test
    @DisplayName("the task returned by an edit is the one find returns afterwards")
    void returnedVersionIsStored() {
        Task task = tasks.create(details("Buy oat milk"));

        Task tagged = tasks.tag(task.id(), "errand");

        assertSame(tagged, tasks.find(task.id()).orElseThrow());
    }

    private static TaskDetails details(String title) {
        return new TaskDetails(title, Priority.MEDIUM, DUE);
    }
}
