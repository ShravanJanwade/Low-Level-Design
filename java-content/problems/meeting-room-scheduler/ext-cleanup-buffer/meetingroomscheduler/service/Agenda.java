package meetingroomscheduler.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Optional;
import java.util.TreeMap;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.TimeSlot;

/**
 * One room's or one person's meetings, sorted by start time and never closer together than the
 * buffer, so a clash check looks at two neighbors instead of every meeting.
 */
final class Agenda {
    private final NavigableMap<LocalDateTime, Meeting> byStart = new TreeMap<>();
    private final Duration buffer;

    /** An agenda whose meetings may sit back to back, as a person's do. */
    Agenda() {
        this(Duration.ZERO);
    }

    /** An agenda that keeps this much free time on each side of every meeting, as a room's does. */
    Agenda(Duration buffer) {
        this.buffer = buffer;
    }

    /** The meeting that comes within the buffer of the slot, if any. Only its two neighbors can. */
    Optional<Meeting> clashWith(TimeSlot slot) {
        TimeSlot padded = new TimeSlot(slot.start().minus(buffer), slot.end().plus(buffer));
        Map.Entry<LocalDateTime, Meeting> before = byStart.floorEntry(padded.start());
        if (before != null && before.getValue().slot().overlaps(padded)) {
            return Optional.of(before.getValue());
        }
        Map.Entry<LocalDateTime, Meeting> after = byStart.ceilingEntry(padded.start());
        if (after != null && after.getValue().slot().overlaps(padded)) {
            return Optional.of(after.getValue());
        }
        return Optional.empty();
    }

    boolean isFree(TimeSlot slot) {
        return clashWith(slot).isEmpty();
    }

    void add(Meeting meeting) {
        if (!isFree(meeting.slot())) {
            throw new IllegalStateException(meeting.id() + " is too close to a meeting already in this agenda");
        }
        byStart.put(meeting.slot().start(), meeting);
    }

    void remove(Meeting meeting) {
        byStart.remove(meeting.slot().start(), meeting);
    }

    /** Every meeting, earliest first. */
    List<Meeting> meetings() {
        return List.copyOf(byStart.values());
    }

    /** The moments inside the window when a meeting here stops blocking: its end plus the buffer. */
    List<LocalDateTime> freeAgainDuring(TimeSlot window) {
        TimeSlot reach = new TimeSlot(window.start().minus(buffer), window.end());
        return during(reach).stream()
                .map(meeting -> meeting.slot().end().plus(buffer))
                .filter(time -> time.isAfter(window.start()) && time.isBefore(window.end()))
                .toList();
    }

    /** The meetings that overlap the window, earliest first, including one that began before it. */
    private List<Meeting> during(TimeSlot window) {
        List<Meeting> found = new ArrayList<>();
        Map.Entry<LocalDateTime, Meeting> before = byStart.lowerEntry(window.start());
        if (before != null && before.getValue().slot().overlaps(window)) {
            found.add(before.getValue());
        }
        found.addAll(byStart.subMap(window.start(), true, window.end(), false).values());
        return found;
    }
}
