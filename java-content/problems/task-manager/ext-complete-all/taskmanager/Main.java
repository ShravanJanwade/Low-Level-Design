package taskmanager;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Priority;
import taskmanager.model.TaskDetails;
import taskmanager.service.TaskManager;
import taskmanager.spec.TaskSpecs;

/** The bulk-complete extension: three errands finished in one step, then reopened by a single undo. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TaskManager tasks = new TaskManager(clock);
        LocalDate due = LocalDate.parse("2026-03-05");
        for (String title : new String[] {"Buy oat milk", "Post the parcel", "Return the library book"}) {
            tasks.tag(tasks.create(new TaskDetails(title, Priority.MEDIUM, due)).id(), "errand");
        }

        clock.advance(Duration.ofMinutes(30));
        System.out.println("Completed " + tasks.completeAll(TaskSpecs.hasTag("errand")) + " errands in one step");
        tasks.undo();
        System.out.println("Open after one undo: " + tasks.search(TaskSpecs.hasTag("errand")).stream()
                .filter(task -> task.status().name().equals("OPEN")).count());

        tasks.activityLog().stream().skip(6).map(Main::line).forEach(System.out::println);
    }

    private static String line(ActivityEntry entry) {
        return LocalTime.ofInstant(entry.at(), ZoneOffset.UTC) + " " + entry.description();
    }
}
