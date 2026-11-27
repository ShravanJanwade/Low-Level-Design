package snakeandladder.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BoardReader")
class BoardReaderTest {
    @Test
    @DisplayName("reads snakes, ladders, boosts and traps from text")
    void readsEveryKind() {
        Board board = BoardReader.standard().read(30, List.of("snake 17 4", "ladder 3 11", "boost 14 4", "trap 22"));

        assertEquals(4, board.destinationFrom(17));
        assertEquals(11, board.destinationFrom(3));
        assertEquals(18, board.destinationFrom(14));
        assertEquals(0, board.destinationFrom(22));
    }

    @Test
    @DisplayName("a new kind of cell is one register call")
    void registerNewKind() {
        BoardReader reader = BoardReader.standard().register("portal", (position, numbers) -> landedOn -> numbers.get(0));

        assertEquals(25, reader.read(30, List.of("portal 5 25")).destinationFrom(5));
    }

    @Test
    @DisplayName("an unknown kind of cell is refused")
    void unknownKind() {
        assertThrows(IllegalArgumentException.class, () -> BoardReader.standard().read(30, List.of("volcano 9")));
    }
}
