package taskmanager;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import taskmanager.exception.TaskNotFoundException;
import taskmanager.model.Priority;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.service.TaskManager;

/** Runs part 1: create three tasks, edit and tag them, complete one, and refuse two bad requests. */
public final class Main {
    private static final LocalDate MARCH_3 = LocalDate.parse("2026-03-03");

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TaskManager tasks = new TaskManager(clock);

        Task milk = tasks.create(new TaskDetails("Buy oat milk", Priority.HIGH, MARCH_3));
        tasks.create(new TaskDetails("Book the dentist", Priority.MEDIUM, LocalDate.parse("2026-03-10")));
        tasks.create(new TaskDetails("Renew passport", Priority.LOW, LocalDate.parse("2026-02-20")));

        clock.advance(Duration.ofMinutes(5));
        tasks.tag(milk.id(), "Errand");
        tasks.tag("T3", "errand");
        tasks.update("T2", new TaskDetails("Book the dentist for Ana", Priority.MEDIUM, LocalDate.parse("2026-03-09")));
        clock.advance(Duration.ofMinutes(55));
        tasks.complete(milk.id());

        tasks.all().forEach(task -> System.out.println(show(task)));
        try {
            tasks.complete(milk.id());
        } catch (IllegalStateException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        try {
            tasks.tag("T9", "home");
        } catch (TaskNotFoundException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    static String show(Task task) {
        LocalTime changed = LocalTime.ofInstant(task.updatedAt(), ZoneOffset.UTC);
        return task.id() + " " + task.status() + " " + task.priority() + " due " + task.due() + " \"" + task.title() + "\" "
                + task.tags() + " (changed " + changed + ")";
    }
}
