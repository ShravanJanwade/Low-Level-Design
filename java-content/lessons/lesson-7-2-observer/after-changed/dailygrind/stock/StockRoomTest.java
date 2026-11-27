package dailygrind.stock;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StockRoom")
class StockRoomTest {
    private final StockRoom room = new StockRoom();
    private final List<String> heard = new ArrayList<>();

    @Test
    @DisplayName("tells every listener about each change, in the order they subscribed")
    void notifiesEveryListener() {
        room.subscribe((ingredient, left) -> heard.add("first " + ingredient + " " + left));
        room.subscribe((ingredient, left) -> heard.add("second " + ingredient + " " + left));
        room.restock("Beans", 4);
        assertEquals(List.of("first Beans 4", "second Beans 4"), heard);
    }

    @Test
    @DisplayName("stops telling a listener once it unsubscribes")
    void unsubscribe() {
        StockListener listener = (ingredient, left) -> heard.add(ingredient + " " + left);
        room.subscribe(listener);
        room.restock("Beans", 4);
        room.unsubscribe(listener);
        room.use("Beans", 1);
        assertEquals(List.of("Beans 4"), heard);
    }

    @Test
    @DisplayName("refuses to use more than is left")
    void notEnough() {
        assertThrows(IllegalStateException.class, () -> room.use("Oat milk", 1));
    }
}
