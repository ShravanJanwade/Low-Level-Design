package taskmanager.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.ManualClock;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;
import taskmanager.sort.TaskOrder;
import taskmanager.spec.TaskSpecs;

@DisplayName("TaskManager search, part 2")
class SearchTest {
    private static final LocalDate TODAY = LocalDate.parse("2026-03-02");

    private final TaskManager tasks = new TaskManager(new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));

    /** T1 milk (HIGH, overdue errand), T2 dentist (MEDIUM, health), T3 passport (LOW, overdue errand), T4 bike (HIGH, done). */
    @BeforeEach
    void fourTasks() {
        tasks.create(new TaskDetails("Buy oat milk", Priority.HIGH, TODAY.minusDays(1)));
        tasks.create(new TaskDetails("Book the dentist", Priority.MEDIUM, TODAY.plusDays(8)));
        tasks.create(new TaskDetails("Renew passport", Priority.LOW, TODAY.minusDays(10)));
        tasks.create(new TaskDetails("Fix the bike light", Priority.HIGH, TODAY.minusDays(3)));
        tasks.tag("T1", "errand");
        tasks.tag("T2", "health");
        tasks.tag("T3", "errand");
        tasks.complete("T4");
    }

    @Test
    @DisplayName("search by tag returns only the tagged tasks, oldest first")
    void byTag() {
        assertEquals(List.of("T1", "T3"), ids(tasks.search(TaskSpecs.hasTag("errand"))));
    }

    @Test
    @DisplayName("and keeps the tasks that meet both rules")
    void andRule() {
        List<Task> found = tasks.search(TaskSpecs.hasTag("errand").and(TaskSpecs.priorityAtLeast(Priority.MEDIUM)));

        assertEquals(List.of("T1"), ids(found));
    }

    @Test
    @DisplayName("or keeps the tasks that meet either rule")
    void orRule() {
        List<Task> found = tasks.search(TaskSpecs.hasTag("health").or(TaskSpecs.hasStatus(TaskStatus.DONE)));

        assertEquals(List.of("T2", "T4"), ids(found));
    }

    @Test
    @DisplayName("not keeps the tasks a rule rejects")
    void notRule() {
        assertEquals(List.of("T2", "T4"), ids(tasks.search(TaskSpecs.hasTag("errand").not())));
    }

    @Test
    @DisplayName("overdue means open and due before today, so a done task never is")
    void overdue() {
        assertEquals(List.of("T1", "T3"), ids(tasks.search(TaskSpecs.overdueOn(TODAY))));
    }

    @Test
    @DisplayName("sorting by priority puts HIGH first, and equal priorities keep creation order")
    void byPriority() {
        assertEquals(List.of("T1", "T4", "T2", "T3"), ids(tasks.search(TaskSpecs.anyTask(), TaskOrder.byPriority())));
    }

    @Test
    @DisplayName("sorting by due date puts the earliest first")
    void byDueDate() {
        assertEquals(List.of("T3", "T4", "T1", "T2"), ids(tasks.search(TaskSpecs.anyTask(), TaskOrder.byDueDate())));
    }

    @Test
    @DisplayName("a search with no matches returns an empty list")
    void noMatches() {
        assertEquals(List.of(), tasks.search(TaskSpecs.hasTag("garden")));
    }

    private static List<String> ids(List<Task> found) {
        return found.stream().map(Task::id).toList();
    }
}
