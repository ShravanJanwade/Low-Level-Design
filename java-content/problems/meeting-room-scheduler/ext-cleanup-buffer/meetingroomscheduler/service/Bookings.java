package meetingroomscheduler.service;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.Room;

/**
 * Every booked meeting, found by id, by room and by person. The three indexes always change
 * together, so a meeting is never in one and missing from another.
 */
final class Bookings {
    private final Map<String, Meeting> byId = new HashMap<>();
    private final Map<String, Agenda> byRoom = new HashMap<>();
    private final Map<String, Agenda> byPerson = new HashMap<>();

    /** Rooms keep the cleanup time free after each meeting; people's meetings may sit back to back. */
    Bookings(List<Room> rooms, Duration cleanup) {
        rooms.forEach(room -> byRoom.put(room.id(), new Agenda(cleanup)));
    }

    Optional<Meeting> meeting(String meetingId) {
        return Optional.ofNullable(byId.get(meetingId));
    }

    /** The room's agenda. Throws IllegalArgumentException for a room the scheduler does not have. */
    Agenda room(String roomId) {
        Agenda agenda = byRoom.get(roomId);
        if (agenda == null) {
            throw new IllegalArgumentException("Unknown room " + roomId);
        }
        return agenda;
    }

    /** The person's agenda, or empty for someone who has no meetings yet. */
    Optional<Agenda> person(String name) {
        return Optional.ofNullable(byPerson.get(name));
    }

    void add(Meeting meeting) {
        room(meeting.roomId()).add(meeting);
        meeting.attendees().forEach(name -> byPerson.computeIfAbsent(name, n -> new Agenda()).add(meeting));
        byId.put(meeting.id(), meeting);
    }

    void remove(Meeting meeting) {
        byId.remove(meeting.id());
        room(meeting.roomId()).remove(meeting);
        meeting.attendees().forEach(name -> byPerson.get(name).remove(meeting));
    }
}
