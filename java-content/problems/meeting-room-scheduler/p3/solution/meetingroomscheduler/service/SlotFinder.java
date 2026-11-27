package meetingroomscheduler.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NavigableSet;
import java.util.Optional;
import java.util.TreeSet;
import java.util.stream.Stream;
import meetingroomscheduler.model.TimeSlot;

/**
 * Finds the earliest slot when every person's agenda is free and at least one room's agenda is
 * free too. The answer always starts at the window's start or when some meeting ends, so those
 * are the only starts worth trying.
 */
final class SlotFinder {
    private final List<Agenda> people;
    private final List<Agenda> rooms;

    SlotFinder(List<Agenda> people, List<Agenda> rooms) {
        this.people = List.copyOf(people);
        this.rooms = List.copyOf(rooms);
    }

    Optional<TimeSlot> earliest(Duration length, TimeSlot window) {
        for (LocalDateTime start : candidateStarts(window)) {
            TimeSlot slot = TimeSlot.of(start, length);
            if (slot.end().isAfter(window.end())) {
                return Optional.empty();
            }
            if (people.stream().allMatch(agenda -> agenda.isFree(slot))
                    && rooms.stream().anyMatch(agenda -> agenda.isFree(slot))) {
                return Optional.of(slot);
            }
        }
        return Optional.empty();
    }

    /** The window's start and every meeting end inside the window, earliest first, each once. */
    private NavigableSet<LocalDateTime> candidateStarts(TimeSlot window) {
        NavigableSet<LocalDateTime> starts = new TreeSet<>();
        starts.add(window.start());
        Stream.concat(people.stream(), rooms.stream())
                .flatMap(agenda -> agenda.during(window).stream())
                .map(meeting -> meeting.slot().end())
                .filter(end -> end.isBefore(window.end()))
                .forEach(starts::add);
        return starts;
    }
}
