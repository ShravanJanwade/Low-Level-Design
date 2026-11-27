package meetingroomscheduler.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Optional;
import meetingroomscheduler.model.Room;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("SmallestFitSelector, hidden cases")
class SmallestFitSelectorHiddenTest {
    private final RoomSelector selector = new SmallestFitSelector();

    @Test
    @DisplayName("SmallestFitSelector picks the smallest room that seats everyone")
    void smallestThatFits() {
        Room board = new Room("Board", 10);
        Room huddle = new Room("Huddle", 4);
        Room focus = new Room("Focus", 2);

        assertEquals(Optional.of(huddle), selector.choose(List.of(board, huddle, focus), 3));
    }

    @Test
    @DisplayName("SmallestFitSelector breaks a tie between rooms of the same size by room id")
    void tieByRoomId() {
        Room oak = new Room("Oak", 4);
        Room elm = new Room("Elm", 4);

        assertEquals(Optional.of(elm), selector.choose(List.of(oak, elm), 4));
    }

    @Test
    @DisplayName("SmallestFitSelector answers empty when no free room is big enough")
    void emptyWhenNothingFits() {
        assertEquals(Optional.empty(), selector.choose(List.of(new Room("Focus", 2)), 3));
        assertEquals(Optional.empty(), selector.choose(List.of(), 1));
    }
}
