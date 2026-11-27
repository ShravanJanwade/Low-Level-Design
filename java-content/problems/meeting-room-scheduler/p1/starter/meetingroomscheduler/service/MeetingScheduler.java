package meetingroomscheduler.service;

import java.util.List;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.strategy.RoomSelector;

/**
 * Books meetings into rooms without clashes: no room and no person is ever in two meetings at
 * once, and the room selector chooses among the rooms that are free.
 */
public final class MeetingScheduler {

    public MeetingScheduler(List<Room> rooms, RoomSelector selector) {
        throw new UnsupportedOperationException("Part 1: keep the rooms, the selector and an empty agenda per room");
    }

    /** Books the request into the room the selector picks among the free ones. */
    public Meeting book(MeetingRequest request) {
        throw new UnsupportedOperationException(
                "Part 1: check the attendees, list the free rooms, let the selector choose, then record the meeting");
    }

    /** Cancels a booked meeting, which frees its room and its attendees. */
    public void cancel(String meetingId) {
        throw new UnsupportedOperationException("Part 1: remove the meeting from its room and its attendees");
    }

    /** The room's meetings, earliest first. */
    public List<Meeting> meetingsIn(String roomId) {
        throw new UnsupportedOperationException("Part 1: list the room's meetings by start time");
    }

    /** The meetings a person attends, earliest first; empty for someone who has none. */
    public List<Meeting> meetingsOf(String person) {
        throw new UnsupportedOperationException("Part 1: list the person's meetings by start time");
    }
}
