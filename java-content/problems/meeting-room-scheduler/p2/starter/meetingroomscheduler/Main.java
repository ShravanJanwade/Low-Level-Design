package meetingroomscheduler;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.service.MeetingScheduler;
import meetingroomscheduler.strategy.SmallestFitSelector;

/** Runs part 1: one Monday morning of bookings, two refusals and a cancellation. */
public final class Main {
    private static final Set<String> EVERYONE = Set.of(
            "Ana", "Ben", "Chen", "Dev", "Eve", "Fay", "Gus", "Hal", "Ivy", "Jon", "Kai");

    public static void main(String[] args) {
        List<Room> rooms = List.of(new Room("Focus", 2), new Room("Huddle", 4), new Room("Board", 10));
        MeetingScheduler scheduler = new MeetingScheduler(rooms, new SmallestFitSelector());
        System.out.println("Rooms: Focus seats 2, Huddle seats 4, Board seats 10");

        Meeting review = book(scheduler, "Design review", slot(9, 0, 10, 0), Set.of("Ana", "Ben", "Chen")).orElseThrow();
        book(scheduler, "Sales sync", slot(9, 30, 10, 30), Set.of("Dev", "Eve"));
        book(scheduler, "Planning", slot(9, 30, 10, 0), Set.of("Fay", "Gus", "Hal"));
        book(scheduler, "1:1", slot(9, 30, 10, 0), Set.of("Ana", "Dev"));
        book(scheduler, "Retro", slot(10, 0, 11, 0), Set.of("Ana", "Ben", "Chen"));
        book(scheduler, "All hands", slot(14, 0, 15, 0), EVERYONE);

        scheduler.cancel(review.id());
        System.out.println(review.id() + " " + review.title() + " is cancelled");
        book(scheduler, "1:1", slot(9, 0, 9, 30), Set.of("Ana", "Dev"));
        for (String room : List.of("Focus", "Huddle")) {
            StringBuilder line = new StringBuilder(room + " today:");
            scheduler.meetingsIn(room).forEach(m -> line.append(' ').append(m.id()).append(' ').append(m.slot()));
            System.out.println(line);
        }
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

    private static TimeSlot slot(int startHour, int startMinute, int endHour, int endMinute) {
        return new TimeSlot(monday(startHour, startMinute), monday(endHour, endMinute));
    }

    private static LocalDateTime monday(int hour, int minute) {
        return LocalDateTime.of(2026, 3, 2, hour, minute);
    }
}
