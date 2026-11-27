package meetingroomscheduler.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** How a meeting repeats: daily or weekly, a fixed number of times. Leave this file as it is. */
public record Recurrence(Frequency frequency, int count) {
    /** The most occurrences one series may have: a year of weekly meetings. */
    public static final int MAX_COUNT = 52;

    public Recurrence {
        Objects.requireNonNull(frequency, "frequency");
        if (count < 1 || count > MAX_COUNT) {
            throw new IllegalArgumentException("A series has 1 to " + MAX_COUNT + " occurrences, got " + count);
        }
    }

    /** The slot of every occurrence, the first one included, earliest first. */
    public List<TimeSlot> slotsFrom(TimeSlot first) {
        Objects.requireNonNull(first, "first");
        if (first.end().isAfter(first.start().plus(1, frequency.step()))) {
            throw new IllegalArgumentException("A " + frequency + " meeting cannot last longer than the gap"
                    + " between its occurrences, or they would overlap");
        }
        List<TimeSlot> slots = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            slots.add(new TimeSlot(first.start().plus(i, frequency.step()), first.end().plus(i, frequency.step())));
        }
        return List.copyOf(slots);
    }
}
