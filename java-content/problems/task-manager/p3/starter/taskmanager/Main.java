package taskmanager;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;
import taskmanager.service.TaskManager;
import taskmanager.sort.TaskOrder;
import taskmanager.spec.TaskSpec;
import taskmanager.spec.TaskSpecs;

/** Runs parts 1 and 2: create and tag four tasks, then search them with filters and orders. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TaskManager tasks = new TaskManager(clock);
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);

        Task milk = tasks.create(new TaskDetails("Buy oat milk", Priority.HIGH, LocalDate.parse("2026-03-01")));
        Task dentist = tasks.create(new TaskDetails("Book the dentist", Priority.MEDIUM, LocalDate.parse("2026-03-10")));
        Task passport = tasks.create(new TaskDetails("Renew passport", Priority.LOW, LocalDate.parse("2026-02-20")));
        Task bike = tasks.create(new TaskDetails("Fix the bike light", Priority.HIGH, LocalDate.parse("2026-02-27")));
        clock.advance(Duration.ofMinutes(5));
        tasks.tag(milk.id(), "errand");
        tasks.tag(passport.id(), "errand");
        tasks.tag(bike.id(), "home");
        tasks.tag(dentist.id(), "health");
        clock.advance(Duration.ofMinutes(5));
        tasks.complete(bike.id());

        TaskSpec overdue = TaskSpecs.overdueOn(today);
        print("Overdue on " + today + ", earliest first", tasks.search(overdue, TaskOrder.byDueDate()));
        TaskSpec openErrands = TaskSpecs.hasTag("errand").and(TaskSpecs.hasStatus(TaskStatus.OPEN));
        print("Open errands, most urgent first", tasks.search(openErrands, TaskOrder.byPriority()));
        print("Not errands, A to Z", tasks.search(TaskSpecs.hasTag("errand").not(), TaskOrder.byTitle()));
        print("HIGH tasks, last changed first", tasks.search(TaskSpecs.priorityAtLeast(Priority.HIGH), TaskOrder.byLastUpdated()));
    }

    private static void print(String heading, List<Task> found) {
        System.out.println(heading + ":");
        found.forEach(task -> System.out.println("  " + show(task)));
    }

    static String show(Task task) {
        LocalTime changed = LocalTime.ofInstant(task.updatedAt(), ZoneOffset.UTC);
        return task.id() + " " + task.status() + " " + task.priority() + " due " + task.due() + " \"" + task.title() + "\" "
                + task.tags() + " (changed " + changed + ")";
    }
}
