package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Daily Grind orders")
class MainTest {
    @Test
    @DisplayName("happy hour takes 20% off")
    void happyHour() {
        assertEquals(360, new HappyHourPricing().apply(450));
    }

    @Test
    @DisplayName("a placed order can be found by its id")
    void findsOrder() {
        OrderService service = new OrderService(new InMemoryOrderRepository(), new HappyHourPricing());
        Order order = service.place("latte", 450);
        assertEquals("latte", service.find(order.id()).drink());
    }

    @Test
    @DisplayName("an unknown id is rejected")
    void unknownId() {
        OrderService service = new OrderService(new InMemoryOrderRepository(), new HappyHourPricing());
        assertThrows(OrderNotFoundException.class, () -> service.find("A-99"));
    }
}
