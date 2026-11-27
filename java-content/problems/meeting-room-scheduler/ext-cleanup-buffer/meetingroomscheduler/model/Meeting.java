package meetingroomscheduler.model;

import java.util.Collections;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;

/** A booked meeting: its id, the room it got, who attends and when. */
public record Meeting(String id, String roomId, String title, Set<String> attendees, TimeSlot slot) {
    public Meeting {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(roomId, "roomId");
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(attendees, "attendees");
        Objects.requireNonNull(slot, "slot");
        attendees = Collections.unmodifiableSortedSet(new TreeSet<>(attendees));
    }
}
