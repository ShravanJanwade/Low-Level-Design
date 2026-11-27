package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.exception.TaskNotFoundException;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;

@DisplayName("TaskManager, part 1")
class TaskManagerTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final LocalDate DUE = LocalDate.parse("2026-03-05");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final TaskManager tasks = new TaskManager(clock);

    @Test
    @DisplayName("a new task gets id T1, an open status, no tags and the clock's time")
    void createFirstTask() {
        Task task = tasks.create(details("Buy oat milk"));

        assertEquals("T1", task.id());
        assertEquals(TaskStatus.OPEN, task.status());
        assertEquals(Set.of(), task.tags());
        assertEquals(NINE_AM, task.createdAt());
        assertEquals(NINE_AM, task.updatedAt());
    }

    @Test
    @DisplayName("each new task gets the next id")
    void idsCountUp() {
        tasks.create(details("Buy oat milk"));

        Task second = tasks.create(details("Book the dentist"));

        assertEquals("T2", second.id());
    }

    @Test
    @DisplayName("update replaces the details and stamps the time of the change")
    void updateReplacesDetails() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofMinutes(5));
        TaskDetails changed = new TaskDetails("Buy oat milk and bread", Priority.HIGH, DUE.plusDays(1));

        Task updated = tasks.update(task.id(), changed);

        assertEquals(changed, updated.details());
        assertEquals(NINE_AM.plusSeconds(300), updated.updatedAt());
        assertEquals(updated, tasks.find(task.id()).orElseThrow());
    }

    @Test
    @DisplayName("a tag is stored trimmed and in lower case")
    void tagIsNormalized() {
        Task task = tasks.create(details("Buy oat milk"));

        Task tagged = tasks.tag(task.id(), "  Errand ");

        assertEquals(Set.of("errand"), tagged.tags());
    }

    @Test
    @DisplayName("untag removes a tag")
    void untagRemovesTag() {
        Task task = tasks.create(details("Buy oat milk"));
        tasks.tag(task.id(), "errand");
        tasks.tag(task.id(), "home");

        Task untagged = tasks.untag(task.id(), "ERRAND");

        assertEquals(Set.of("home"), untagged.tags());
    }

    @Test
    @DisplayName("complete marks an open task done")
    void completeMarksDone() {
        Task task = tasks.create(details("Buy oat milk"));
        clock.advance(Duration.ofHours(1));

        Task done = tasks.complete(task.id());

        assertEquals(TaskStatus.DONE, done.status());
        assertEquals(NINE_AM.plusSeconds(3600), done.updatedAt());
    }

    @Test
    @DisplayName("all lists every task in the order it was created")
    void allInCreationOrder() {
        tasks.create(details("Buy oat milk"));
        tasks.create(details("Book the dentist"));
        tasks.create(details("Renew passport"));
        tasks.update("T1", details("Buy oat milk today"));

        List<String> ids = tasks.all().stream().map(Task::id).toList();

        assertEquals(List.of("T1", "T2", "T3"), ids);
    }

    @Test
    @DisplayName("an unknown id throws TaskNotFoundException")
    void unknownId() {
        assertThrows(TaskNotFoundException.class, () -> tasks.tag("T9", "home"));
    }

    private static TaskDetails details(String title) {
        return new TaskDetails(title, Priority.MEDIUM, DUE);
    }
}
