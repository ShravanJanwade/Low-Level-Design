package taskscheduler.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.service.TaskScheduler;

@DisplayName("DailyTrigger")
class DailyTriggerTest {
    private static final Instant MONDAY_NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Trigger WEEKDAYS_AT_EIGHT =
            new DailyTrigger(LocalTime.of(8, 0), EnumSet.range(DayOfWeek.MONDAY, DayOfWeek.FRIDAY), ZoneOffset.UTC);

    @Test
    @DisplayName("a weekday trigger runs at 08:00 on the next weekday and skips the weekend")
    void skipsTheWeekend() {
        assertEquals(Optional.of(Instant.parse("2026-03-03T08:00:00Z")), WEEKDAYS_AT_EIGHT.nextRunAfter(MONDAY_NINE_AM));
        assertEquals(Optional.of(Instant.parse("2026-03-09T08:00:00Z")),
                WEEKDAYS_AT_EIGHT.nextRunAfter(Instant.parse("2026-03-06T09:00:00Z")));
    }

    @Test
    @DisplayName("the scheduler runs a task on any trigger, and the trigger alone picks the next time")
    void plugsIntoTheScheduler() {
        ManualClock clock = new ManualClock(MONDAY_NINE_AM);
        TaskScheduler scheduler = new TaskScheduler(clock);
        scheduler.scheduleWith("open-till", () -> { }, Priority.HIGH, WEEKDAYS_AT_EIGHT);
        assertEquals(Optional.of(Instant.parse("2026-03-03T08:00:00Z")), scheduler.nextDueTime());

        clock.advance(Duration.ofHours(23));

        assertEquals(1, scheduler.runDue());
        assertEquals(Optional.of(Instant.parse("2026-03-04T08:00:00Z")), scheduler.nextDueTime());
    }

    @Test
    @DisplayName("a trigger with no days is rejected")
    void needsADay() {
        assertThrows(IllegalArgumentException.class, () -> new DailyTrigger(LocalTime.NOON, Set.of(), ZoneOffset.UTC));
    }
}
