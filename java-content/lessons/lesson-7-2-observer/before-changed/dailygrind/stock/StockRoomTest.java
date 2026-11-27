package dailygrind.stock;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StockRoom")
class StockRoomTest {
    private final MenuBoard board = new MenuBoard();
    private final ReorderList reorders = new ReorderList();
    private final LoyaltyApp loyalty = new LoyaltyApp();
    private final StockRoom room = new StockRoom(board, reorders, loyalty);

    @Test
    @DisplayName("hides drinks in the loyalty app once their ingredient runs out")
    void loyaltyHides() {
        room.restock("Oat milk", 1);
        room.use("Oat milk", 1);
        assertEquals(List.of("Oat milk"), loyalty.hidden());
    }

    @Test
    @DisplayName("marks an ingredient sold out when it reaches zero")
    void soldOut() {
        room.restock("Oat milk", 2);
        room.use("Oat milk", 2);
        assertEquals(List.of("Oat milk"), board.soldOut());
    }

    @Test
    @DisplayName("puts an ingredient on the reorder list at three units or fewer")
    void reorder() {
        room.restock("Beans", 5);
        room.use("Beans", 2);
        assertEquals(List.of("Beans"), reorders.items());
    }

    @Test
    @DisplayName("refuses to use more than is left")
    void notEnough() {
        assertThrows(IllegalStateException.class, () -> room.use("Oat milk", 1));
    }
}
