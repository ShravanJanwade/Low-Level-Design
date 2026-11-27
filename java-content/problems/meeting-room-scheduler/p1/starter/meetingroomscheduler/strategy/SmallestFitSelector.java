package meetingroomscheduler.strategy;

import java.util.List;
import java.util.Optional;
import meetingroomscheduler.model.Room;

/** Gives each meeting the smallest free room that seats everyone, so big rooms stay free for big groups. */
public final class SmallestFitSelector implements RoomSelector {

    @Override
    public Optional<Room> choose(List<Room> freeRooms, int headcount) {
        throw new UnsupportedOperationException(
                "Part 1: the smallest room that seats headcount people, then the lowest room id");
    }
}
