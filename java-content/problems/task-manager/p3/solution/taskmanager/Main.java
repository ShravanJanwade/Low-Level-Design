package taskmanager;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.service.TaskManager;
import taskmanager.sort.TaskOrder;
import taskmanager.spec.TaskSpec;
import taskmanager.spec.TaskSpecs;

/** Runs all three parts: create and tag tasks, search them, then undo and redo changes and print the log. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TaskManager tasks = new TaskManager(clock);
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);

        Task milk = tasks.create(new TaskDetails("Buy oat milk", Priority.HIGH, LocalDate.parse("2026-03-01")));
        Task passport = tasks.create(new TaskDetails("Renew passport", Priority.LOW, LocalDate.parse("2026-02-20")));
        clock.advance(Duration.ofMinutes(5));
        tasks.tag(milk.id(), "errand");
        tasks.tag(passport.id(), "errand");
        TaskSpec overdueErrands = TaskSpecs.overdueOn(today).and(TaskSpecs.hasTag("errand"));
        print("Overdue errands, most urgent first", tasks.search(overdueErrands, TaskOrder.byPriority()));

        clock.advance(Duration.ofMinutes(5));
        tasks.update(passport.id(), new TaskDetails("Renew passport", Priority.HIGH, LocalDate.parse("2026-02-20")));
        tasks.complete(milk.id());
        print("After raising the passport and finishing the milk", tasks.search(overdueErrands, TaskOrder.byPriority()));

        clock.advance(Duration.ofMinutes(1));
        tasks.undo();
        tasks.undo();
        print("After two undos", tasks.search(overdueErrands, TaskOrder.byPriority()));
        tasks.redo();
        System.out.println("Can undo: " + tasks.canUndo() + ", can redo: " + tasks.canRedo());

        System.out.println("Activity log:");
        for (ActivityEntry entry : tasks.activityLog()) {
            System.out.println("  " + LocalTime.ofInstant(entry.at(), ZoneOffset.UTC) + " " + entry.description());
        }
    }

    private static void print(String heading, List<Task> found) {
        System.out.println(heading + ":");
        found.forEach(task -> System.out.println("  " + task.id() + " " + task.priority() + " \"" + task.title() + "\""));
    }
}
