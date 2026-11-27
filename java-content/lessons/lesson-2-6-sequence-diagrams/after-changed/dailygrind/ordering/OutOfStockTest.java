package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A sold-out drink")
class OutOfStockTest {
    @Test
    @DisplayName("is refused before the card is charged")
    void refusedBeforeCharging() {
        StockRoom stock = new StockRoom(Map.of("latte", 0));
        CardTerminal terminal = new CardTerminal();
        OrderService service = new OrderService(stock, terminal, new Kitchen());
        assertEquals("Out of latte; Ana was not charged", service.placeOrder("Ana", "latte", 450));
        assertEquals(List.of(), terminal.charges());
    }
}
