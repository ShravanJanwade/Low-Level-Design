package meetingroomscheduler.strategy;

import java.util.List;
import java.util.Optional;
import meetingroomscheduler.model.Room;

/** Chooses which free room a meeting gets. Leave this file as it is. */
@FunctionalInterface
public interface RoomSelector {
    /**
     * Picks one of the rooms that are free for the whole meeting, or returns empty when none of
     * them seats headcount people.
     */
    Optional<Room> choose(List<Room> freeRooms, int headcount);
}
