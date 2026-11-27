package meetingroomscheduler.model;

import java.util.List;
import java.util.Objects;

/** A booked recurring meeting: the series id and every occurrence, earliest first. */
public record MeetingSeries(String id, List<Meeting> occurrences) {
    public MeetingSeries {
        Objects.requireNonNull(id, "id");
        occurrences = List.copyOf(Objects.requireNonNull(occurrences, "occurrences"));
        if (occurrences.isEmpty()) {
            throw new IllegalArgumentException("A series has at least one occurrence");
        }
    }
}
