package meetingroomscheduler.strategy;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import meetingroomscheduler.model.Room;

/** Gives each meeting the smallest free room that seats everyone, so big rooms stay free for big groups. */
public final class SmallestFitSelector implements RoomSelector {
    private static final Comparator<Room> SMALLEST_FIRST =
            Comparator.comparingInt(Room::capacity).thenComparing(Room::id);

    @Override
    public Optional<Room> choose(List<Room> freeRooms, int headcount) {
        return freeRooms.stream().filter(room -> room.capacity() >= headcount).min(SMALLEST_FIRST);
    }
}
