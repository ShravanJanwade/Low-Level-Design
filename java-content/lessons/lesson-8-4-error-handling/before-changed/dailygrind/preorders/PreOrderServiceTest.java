package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalTime;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pre-orders")
class PreOrderServiceTest {
    private final PreOrderService service = new PreOrderService(new InMemoryPreOrderRepository(), Set.of("pumpkin latte"));

    @Test
    @DisplayName("a pre-order for a drink in stock is placed")
    void placed() {
        assertEquals("P-1", service.place("Maya", "flat white", LocalTime.of(8, 30)).id());
    }

    @Test
    @DisplayName("a sold-out drink comes back as null")
    void soldOutIsNull() {
        assertNull(service.place("Priya", "pumpkin latte", LocalTime.of(9, 0)));
    }

    @Test
    @DisplayName("the counter offers a flat white, and the app apologizes, for a sold-out drink")
    void soldOutOnBothScreens() {
        LocalTime nine = LocalTime.of(9, 0);

        assertEquals("Sold out. Offer a flat white instead.", new CounterScreen(service).place("Priya", "pumpkin latte", nine));
        assertEquals("Sorry, that drink has sold out today.", new AppScreen(service).place("Priya", "pumpkin latte", nine));
    }

    @Test
    @DisplayName("a fourth waiting pre-order is refused on both screens")
    void fourthRefused() {
        for (int hour = 8; hour <= 10; hour++) {
            service.place("Maya", "flat white", LocalTime.of(hour, 0));
        }
        LocalTime eleven = LocalTime.of(11, 0);

        assertEquals("Three pre-orders already waiting. Collect one first.", new CounterScreen(service).place("Maya", "latte", eleven));
        assertEquals("Sorry: you already have three drinks waiting. Collect one first.", new AppScreen(service).place("Maya", "latte", eleven));
    }
}
