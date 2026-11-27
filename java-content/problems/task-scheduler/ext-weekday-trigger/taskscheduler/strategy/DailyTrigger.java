package taskscheduler.strategy;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** Runs at one time of day on chosen days of the week, such as 08:00 on weekdays, in one time zone. */
public record DailyTrigger(LocalTime time, Set<DayOfWeek> days, ZoneId zone) implements Trigger {
    public DailyTrigger {
        Objects.requireNonNull(time, "time");
        Objects.requireNonNull(zone, "zone");
        days = Set.copyOf(days);
        if (days.isEmpty()) {
            throw new IllegalArgumentException("Pick at least one day");
        }
    }

    /** Today at that time if it is still ahead, otherwise the next chosen day at that time. */
    @Override
    public Optional<Instant> nextRunAfter(Instant now) {
        ZonedDateTime candidate = now.atZone(zone).with(time);
        if (!candidate.toInstant().isAfter(now)) {
            candidate = candidate.plusDays(1);
        }
        while (!days.contains(candidate.getDayOfWeek())) {
            candidate = candidate.plusDays(1);
        }
        return Optional.of(candidate.toInstant());
    }
}
