package dailygrind.stock;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LoyaltyApp")
class LoyaltyAppTest {
    @Test
    @DisplayName("hides drinks once their ingredient runs out")
    void hidesSoldOutDrinks() {
        StockRoom room = new StockRoom();
        LoyaltyApp app = new LoyaltyApp();
        room.subscribe(app);
        room.restock("Oat milk", 1);
        room.use("Oat milk", 1);
        assertEquals(List.of("Oat milk"), app.hidden());
    }
}
