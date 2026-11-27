package taskscheduler;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.service.TaskScheduler;

/** Runs part 1: a café's morning jobs, each run once when it is due, the most urgent first. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TaskScheduler scheduler = new TaskScheduler(clock);
        List<String> ids = List.of(
                schedule(scheduler, "restock-beans", say(clock, "restocking the beans"), Priority.NORMAL, 30),
                schedule(scheduler, "send-report", say(clock, "sending the sales report"), Priority.LOW, 15),
                schedule(scheduler, "bake-croissants", say(clock, "baking croissants"), Priority.HIGH, 15),
                schedule(scheduler, "print-menu", () -> {
                    throw new IllegalStateException("the printer is offline");
                }, Priority.NORMAL, 15));
        System.out.println("Next task due at " + time(scheduler.nextDueTime()));

        runDueAfter(clock, scheduler, 10);
        runDueAfter(clock, scheduler, 5);
        StringBuilder statuses = new StringBuilder("Statuses:");
        ids.forEach(id -> statuses.append(' ').append(id).append(' ').append(scheduler.status(id)));
        System.out.println(statuses);
        System.out.println("Next task due at " + time(scheduler.nextDueTime()));
        runDueAfter(clock, scheduler, 15);
    }

    private static String schedule(TaskScheduler scheduler, String name, Task task, Priority priority, int minutes) {
        String id = scheduler.schedule(name, task, priority, Duration.ofMinutes(minutes));
        System.out.println("Scheduled " + id + " " + name + " (" + priority + ") in " + minutes + " minutes");
        return id;
    }

    private static void runDueAfter(ManualClock clock, TaskScheduler scheduler, int minutes) {
        clock.advance(Duration.ofMinutes(minutes));
        int ran = scheduler.runDue();
        System.out.println(time(Optional.of(clock.instant())) + " runDue ran " + ran);
    }

    /** A task that prints what it does, stamped with the scheduler's clock. */
    private static Task say(ManualClock clock, String what) {
        return () -> System.out.println(time(Optional.of(clock.instant())) + " " + what);
    }

    private static String time(Optional<Instant> instant) {
        return instant.map(i -> LocalTime.ofInstant(i, ZoneOffset.UTC).toString()).orElse("never");
    }
}
