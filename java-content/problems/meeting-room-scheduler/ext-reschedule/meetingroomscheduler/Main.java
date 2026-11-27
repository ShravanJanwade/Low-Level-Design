package meetingroomscheduler;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Frequency;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.MeetingSeries;
import meetingroomscheduler.model.Recurrence;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.service.MeetingScheduler;
import meetingroomscheduler.strategy.SmallestFitSelector;

/** Runs every part: a Monday of bookings, two series, then searches for a time that suits everyone. */
public final class Main {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);
    private static final Set<String> EVERYONE = Set.of(
            "Ana", "Ben", "Chen", "Dev", "Eve", "Fay", "Gus", "Hal", "Ivy", "Jon", "Kai");
    private static final Set<String> TEAM = Set.of("Ana", "Ben", "Chen", "Dev");

    public static void main(String[] args) {
        List<Room> rooms = List.of(new Room("Focus", 2), new Room("Huddle", 4), new Room("Board", 10));
        MeetingScheduler scheduler = new MeetingScheduler(rooms, new SmallestFitSelector());
        System.out.println("Rooms: Focus seats 2, Huddle seats 4, Board seats 10");

        Meeting review = book(scheduler, "Design review", slot(0, 9, 0, 10, 0), Set.of("Ana", "Ben", "Chen")).orElseThrow();
        book(scheduler, "Sales sync", slot(0, 9, 30, 10, 30), Set.of("Dev", "Eve"));
        book(scheduler, "Planning", slot(0, 9, 30, 10, 0), Set.of("Fay", "Gus", "Hal"));
        book(scheduler, "1:1", slot(0, 9, 30, 10, 0), Set.of("Ana", "Dev"));
        book(scheduler, "Retro", slot(0, 10, 0, 11, 0), Set.of("Ana", "Ben", "Chen"));
        book(scheduler, "All hands", slot(0, 14, 0, 15, 0), EVERYONE);
        scheduler.cancel(review.id());
        System.out.println(review.id() + " " + review.title() + " is cancelled");
        book(scheduler, "1:1", slot(0, 9, 0, 9, 30), Set.of("Ana", "Dev"));

        book(scheduler, "Offsite prep", slot(14, 11, 0, 12, 0), Set.of("Fay", "Gus", "Hal"));
        MeetingSeries standUp = bookSeries(scheduler, "Stand-up", slot(0, 11, 0, 11, 15), TEAM,
                new Recurrence(Frequency.WEEKLY, 4)).orElseThrow();
        bookSeries(scheduler, "Check-in", slot(0, 9, 0, 9, 30), Set.of("Ana", "Eve"), new Recurrence(Frequency.DAILY, 5));
        scheduler.cancelSeries(standUp.id());
        System.out.println(standUp.id() + " is cancelled. Board keeps " + ids(scheduler.meetingsIn("Board"))
                + ", and Ana keeps " + ids(scheduler.meetingsOf("Ana")));

        find(scheduler, Set.of("Ana", "Dev"), 45, slot(0, 9, 0, 12, 0));
        find(scheduler, TEAM, 60, slot(0, 9, 0, 11, 30));
        TimeSlot kickOff = find(scheduler, TEAM, 60, slot(0, 9, 0, 13, 0)).orElseThrow();
        Meeting booked = book(scheduler, "Kick-off", kickOff, TEAM).orElseThrow();

        Meeting moved = scheduler.reschedule(booked.id(), slot(0, 11, 30, 12, 30));
        System.out.println(moved.id() + " " + moved.title() + " moves to " + moved.slot() + " in " + moved.roomId());
        try {
            scheduler.reschedule(moved.id(), slot(0, 9, 30, 10, 30));
        } catch (AttendeeBusyException refused) {
            System.out.println("Refused the move: " + refused.getMessage() + ". " + moved.id() + " stays where it was");
        }
    }

    private static Optional<TimeSlot> find(MeetingScheduler scheduler, Set<String> people, int minutes, TimeSlot window) {
        Optional<TimeSlot> found = scheduler.findEarliestSlot(people, Duration.ofMinutes(minutes), window);
        String who = names(people);
        System.out.println(found.map(slot -> "Earliest " + minutes + " minutes for " + who + ": " + slot)
                .orElse("No " + minutes + " free minutes for " + who + " in " + window));
        return found;
    }

    private static String names(Set<String> people) {
        List<String> sorted = List.copyOf(new TreeSet<>(people));
        String last = sorted.get(sorted.size() - 1);
        return sorted.size() == 1 ? last : String.join(", ", sorted.subList(0, sorted.size() - 1)) + " and " + last;
    }

    private static Optional<Meeting> book(MeetingScheduler scheduler, String title, TimeSlot slot, Set<String> people) {
        try {
            Meeting meeting = scheduler.book(new MeetingRequest(title, people, slot));
            System.out.println(meeting.id() + " " + title + " (" + people.size() + " people) gets "
                    + meeting.roomId() + " at " + meeting.slot());
            return Optional.of(meeting);
        } catch (AttendeeBusyException | NoRoomAvailableException refused) {
            System.out.println("Refused " + title + ": " + refused.getMessage());
            return Optional.empty();
        }
    }

    private static Optional<MeetingSeries> bookSeries(
            MeetingScheduler scheduler, String title, TimeSlot first, Set<String> people, Recurrence recurrence) {
        try {
            MeetingSeries series = scheduler.bookRecurring(new MeetingRequest(title, people, first), recurrence);
            List<Meeting> occurrences = series.occurrences();
            Meeting last = occurrences.get(occurrences.size() - 1);
            System.out.println(series.id() + " " + title + ", " + recurrence.frequency() + " x" + recurrence.count()
                    + ": " + occurrences.get(0).id() + " to " + last.id() + " in " + last.roomId()
                    + ", " + first.start().toLocalDate() + " to " + last.slot().start().toLocalDate());
            return Optional.of(series);
        } catch (AttendeeBusyException | NoRoomAvailableException refused) {
            System.out.println("Refused the " + title + " series: " + refused.getMessage());
            return Optional.empty();
        }
    }

    private static String ids(List<Meeting> meetings) {
        return String.join(" and ", meetings.stream().map(Meeting::id).toList());
    }

    /** A slot on the day that is daysAfterMonday days after Monday 2 March 2026. */
    private static TimeSlot slot(int daysAfterMonday, int startHour, int startMinute, int endHour, int endMinute) {
        LocalDate day = MONDAY.plusDays(daysAfterMonday);
        return new TimeSlot(day.atTime(startHour, startMinute), day.atTime(endHour, endMinute));
    }
}
