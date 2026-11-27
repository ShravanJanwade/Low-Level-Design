package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.sort.TaskOrder;
import taskmanager.spec.TaskSpecs;

@DisplayName("TaskManager search, part 2, hidden cases")
class SearchHiddenTest {
    private static final LocalDate TODAY = LocalDate.parse("2026-03-02");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final TaskManager tasks = new TaskManager(clock);

    @Test
    @DisplayName("priorityAtLeast includes the priority itself")
    void priorityAtLeastIsInclusive() {
        create("Low one", Priority.LOW, TODAY);
        create("Medium one", Priority.MEDIUM, TODAY);
        create("High one", Priority.HIGH, TODAY);

        assertEquals(List.of("T2", "T3"), ids(tasks.search(TaskSpecs.priorityAtLeast(Priority.MEDIUM))));
    }

    @Test
    @DisplayName("titleContains ignores case")
    void titleIgnoresCase() {
        create("Buy oat MILK", Priority.LOW, TODAY);
        create("Call Ana", Priority.LOW, TODAY);

        assertEquals(List.of("T1"), ids(tasks.search(TaskSpecs.titleContains("milk"))));
    }

    @Test
    @DisplayName("dueBefore leaves out tasks due on the day itself")
    void dueBeforeIsStrict() {
        create("Due yesterday", Priority.LOW, TODAY.minusDays(1));
        create("Due today", Priority.LOW, TODAY);

        assertEquals(List.of("T1"), ids(tasks.search(TaskSpecs.dueBefore(TODAY))));
    }

    @Test
    @DisplayName("hasTag matches a tag written in any case")
    void hasTagIgnoresCase() {
        create("Buy oat milk", Priority.LOW, TODAY);
        tasks.tag("T1", "errand");

        assertEquals(List.of("T1"), ids(tasks.search(TaskSpecs.hasTag(" ERRAND "))));
    }

    @Test
    @DisplayName("byTitle sorts from A to Z, ignoring case")
    void byTitle() {
        create("call Ana", Priority.LOW, TODAY);
        create("Buy oat milk", Priority.LOW, TODAY);
        create("archive receipts", Priority.LOW, TODAY);

        assertEquals(List.of("T3", "T2", "T1"), ids(tasks.search(TaskSpecs.anyTask(), TaskOrder.byTitle())));
    }

    @Test
    @DisplayName("byLastUpdated puts the most recently changed task first")
    void byLastUpdated() {
        create("First", Priority.LOW, TODAY);
        create("Second", Priority.LOW, TODAY);
        clock.advance(Duration.ofMinutes(1));
        tasks.tag("T1", "touched");

        assertEquals(List.of("T1", "T2"), ids(tasks.search(TaskSpecs.anyTask(), TaskOrder.byLastUpdated())));
    }

    @Test
    @DisplayName("orders combine: by due date, then by priority")
    void ordersCombine() {
        create("Low today", Priority.LOW, TODAY);
        create("High tomorrow", Priority.HIGH, TODAY.plusDays(1));
        create("High today", Priority.HIGH, TODAY);

        List<Task> found = tasks.search(TaskSpecs.anyTask(), TaskOrder.byDueDate().thenComparing(TaskOrder.byPriority()));

        assertEquals(List.of("T3", "T1", "T2"), ids(found));
    }

    @Test
    @DisplayName("the list a search returns cannot be changed")
    void resultIsUnmodifiable() {
        create("Buy oat milk", Priority.LOW, TODAY);

        List<Task> found = tasks.search(TaskSpecs.anyTask());

        assertThrows(UnsupportedOperationException.class, () -> found.clear());
    }

    @Test
    @DisplayName("a search finds the latest version of each task")
    void latestVersion() {
        create("Buy oat milk", Priority.LOW, TODAY);
        tasks.update("T1", new TaskDetails("Buy oat milk", Priority.HIGH, TODAY));

        assertEquals(List.of("T1"), ids(tasks.search(TaskSpecs.priorityAtLeast(Priority.HIGH))));
    }

    private void create(String title, Priority priority, LocalDate due) {
        tasks.create(new TaskDetails(title, priority, due));
    }

    private static List<String> ids(List<Task> found) {
        return found.stream().map(Task::id).toList();
    }
}
