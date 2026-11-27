package meetingroomscheduler.model;

import java.util.Collections;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;

/** What someone asks for: a title, who attends and when. The scheduler picks the room. */
public record MeetingRequest(String title, Set<String> attendees, TimeSlot slot) {
    public MeetingRequest {
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(attendees, "attendees");
        Objects.requireNonNull(slot, "slot");
        if (title.isBlank()) {
            throw new IllegalArgumentException("A meeting needs a title");
        }
        if (attendees.isEmpty()) {
            throw new IllegalArgumentException("A meeting needs at least one attendee");
        }
        if (attendees.stream().anyMatch(name -> name == null || name.isBlank())) {
            throw new IllegalArgumentException("Attendee names must not be blank: " + attendees);
        }
        attendees = Collections.unmodifiableSortedSet(new TreeSet<>(attendees));
    }

    /** How many seats the meeting needs: one per attendee. */
    public int headcount() {
        return attendees.size();
    }

    /** A copy of this request at another time: the same title and attendees, a new slot. */
    public MeetingRequest withSlot(TimeSlot newSlot) {
        return new MeetingRequest(title, attendees, newSlot);
    }
}
