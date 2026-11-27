package meetingroomscheduler.service;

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
 * One room's or one person's meetings, sorted by start time and never overlapping, so a clash
 * check looks at two neighbors instead of every meeting.
 */
final class Agenda {
    private final NavigableMap<LocalDateTime, Meeting> byStart = new TreeMap<>();

    /** The meeting that overlaps the slot, if any. Only the two neighbors of its start can. */
    Optional<Meeting> clashWith(TimeSlot slot) {
        Map.Entry<LocalDateTime, Meeting> before = byStart.floorEntry(slot.start());
        if (before != null && before.getValue().slot().overlaps(slot)) {
            return Optional.of(before.getValue());
        }
        Map.Entry<LocalDateTime, Meeting> after = byStart.ceilingEntry(slot.start());
        if (after != null && after.getValue().slot().overlaps(slot)) {
            return Optional.of(after.getValue());
        }
        return Optional.empty();
    }

    boolean isFree(TimeSlot slot) {
        return clashWith(slot).isEmpty();
    }

    void add(Meeting meeting) {
        if (!isFree(meeting.slot())) {
            throw new IllegalStateException(meeting.id() + " overlaps a meeting already in this agenda");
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

    /** The meetings that overlap the window, earliest first, including one that began before it. */
    List<Meeting> during(TimeSlot window) {
        List<Meeting> found = new ArrayList<>();
        Map.Entry<LocalDateTime, Meeting> before = byStart.lowerEntry(window.start());
        if (before != null && before.getValue().slot().overlaps(window)) {
            found.add(before.getValue());
        }
        found.addAll(byStart.subMap(window.start(), true, window.end(), false).values());
        return found;
    }
}
