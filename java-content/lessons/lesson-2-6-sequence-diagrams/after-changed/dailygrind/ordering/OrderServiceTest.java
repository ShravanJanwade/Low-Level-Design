package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService")
class OrderServiceTest {
    @Test
    @DisplayName("charges the card, and the kitchen makes the drink")
    void placesAnOrder() {
        StockRoom stock = new StockRoom(Map.of("latte", 1));
        CardTerminal terminal = new CardTerminal();
        OrderService service = new OrderService(stock, terminal, new Kitchen());
        assertEquals("latte for Ana", service.placeOrder("Ana", "latte", 450));
        assertEquals(List.of("Ana 450"), terminal.charges());
    }
}
