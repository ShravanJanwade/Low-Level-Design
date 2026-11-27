package taskscheduler;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.service.TaskScheduler;
import taskscheduler.strategy.DailyTrigger;
import taskscheduler.strategy.ExponentialBackoff;
import taskscheduler.strategy.RetryPolicy;
import taskscheduler.strategy.Trigger;

/** Runs all three parts: due tasks by priority, retries with backoff, a recurring check, and workers. */
public final class Main {
    private static final int TIMEOUT_SECONDS = 5;

    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        retriesOnOneThread(clock);
        twoWorkers(clock);
    }

    /** Parts 1 to 3 on the caller's thread, so every line prints in a fixed order. */
    private static void retriesOnOneThread(ManualClock clock) {
        RetryPolicy backoff = new ExponentialBackoff(3, Duration.ofMinutes(1), Duration.ofMinutes(10));
        TaskScheduler scheduler = new TaskScheduler(clock, Runnable::run, backoff);
        AtomicInteger syncCalls = new AtomicInteger();
        List<String> ids = List.of(
                scheduler.schedule("bake-croissants", say(clock, "baking croissants"), Priority.HIGH, Duration.ZERO),
                scheduler.schedule("sync-orders", () -> {
                    if (syncCalls.incrementAndGet() < 3) {
                        throw new IllegalStateException("the till is offline");
                    }
                    say(clock, "orders synced on try " + syncCalls.get()).run();
                }, Priority.NORMAL, Duration.ZERO),
                scheduler.schedule("print-menu", () -> {
                    throw new IllegalStateException("the printer is offline");
                }, Priority.LOW, Duration.ZERO));
        System.out.println("Retries: 3 attempts at most, waiting 1 minute, then 2");
        runDueAfter(clock, scheduler, 0);
        runDueAfter(clock, scheduler, 1);
        runDueAfter(clock, scheduler, 2);
        ids.forEach(id -> System.out.println(id + " " + scheduler.status(id) + ", attempts: " + scheduler.attempts(id)));

        String fridge = scheduler.scheduleRecurring("check-fridge", say(clock, "checking the fridge"), Priority.NORMAL,
                Duration.ZERO, Duration.ofMinutes(10));
        runDueAfter(clock, scheduler, 0);
        System.out.println("cancel " + fridge + ": " + scheduler.cancel(fridge));
        runDueAfter(clock, scheduler, 10);
        System.out.println(fridge + " " + scheduler.status(fridge) + ", attempts: " + scheduler.attempts(fridge));

        Trigger weekdayMornings = new DailyTrigger(LocalTime.of(8, 0), EnumSet.range(DayOfWeek.MONDAY, DayOfWeek.FRIDAY),
                ZoneOffset.UTC);
        String till = scheduler.scheduleWith("open-till", say(clock, "opening the till"), Priority.HIGH, weekdayMornings);
        System.out.println(till + " open-till, weekdays at 08:00: next due " + scheduler.nextDueTime().orElseThrow());
    }

    /** Part 3 on two worker threads: two tasks run at once, and a running task is cancelled. */
    private static void twoWorkers(ManualClock clock) throws InterruptedException {
        ExecutorService workers = Executors.newFixedThreadPool(2);
        TaskScheduler scheduler = new TaskScheduler(clock, workers, RetryPolicy.never());
        CountDownLatch bothRunning = new CountDownLatch(2);
        AtomicInteger together = new AtomicInteger();
        Task meet = () -> {
            bothRunning.countDown();
            if (bothRunning.await(TIMEOUT_SECONDS, TimeUnit.SECONDS)) {
                together.incrementAndGet();
            }
        };
        scheduler.schedule("count-till", meet, Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("count-safe", meet, Priority.NORMAL, Duration.ZERO);
        CountDownLatch reportStarted = new CountDownLatch(1);
        CountDownLatch reportEnded = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        String report = scheduler.schedule("year-end-report", () -> {
            reportStarted.countDown();
            try {
                new CountDownLatch(1).await(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                interrupted.set(true);
                throw e;
            } finally {
                reportEnded.countDown();
            }
        }, Priority.LOW, Duration.ZERO);

        int handed;
        boolean cancelled;
        try {
            handed = scheduler.runDue();
            reportStarted.await(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            cancelled = scheduler.cancel(report);
            reportEnded.await(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        } finally {
            workers.shutdown();
            workers.awaitTermination(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        }
        // Printed only after the workers have stopped, so the output never depends on timing.
        System.out.println("Two workers: runDue handed over " + handed);
        System.out.println("cancel " + report + " while it runs: " + cancelled);
        System.out.println("count-till and count-safe ran at the same moment: " + (together.get() == 2));
        System.out.println(report + " was interrupted: " + interrupted.get() + ", status " + scheduler.status(report));
    }

    private static void runDueAfter(ManualClock clock, TaskScheduler scheduler, int minutes) {
        clock.advance(Duration.ofMinutes(minutes));
        int handed = scheduler.runDue();
        System.out.println(time(clock) + " runDue handed over " + handed);
    }

    /** A task that prints what it does, stamped with the scheduler's clock. */
    private static Task say(ManualClock clock, String what) {
        return () -> System.out.println(time(clock) + " " + what);
    }

    private static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }
}
