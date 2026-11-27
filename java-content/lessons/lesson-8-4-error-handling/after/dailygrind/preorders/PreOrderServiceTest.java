package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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
    @DisplayName("a sold-out drink throws DrinkSoldOutException naming the drink")
    void soldOut() {
        DrinkSoldOutException e =
                assertThrows(DrinkSoldOutException.class, () -> service.place("Priya", "pumpkin latte", LocalTime.of(9, 0)));

        assertEquals("pumpkin latte", e.drink());
    }

    @Test
    @DisplayName("a pickup outside opening hours says what the hours are")
    void outsideHours() {
        InvalidPreOrderException e =
                assertThrows(InvalidPreOrderException.class, () -> service.place("Sam", "mocha", LocalTime.of(21, 0)));

        assertEquals("Pickup must be between 07:00 and 18:00, got 21:00", e.getMessage());
    }

    @Test
    @DisplayName("the counter offers a flat white, and the app apologizes, for a sold-out drink")
    void soldOutOnBothScreens() {
        LocalTime nine = LocalTime.of(9, 0);

        assertEquals("Sold out: pumpkin latte. Offer a flat white instead.", new CounterScreen(service).place("Priya", "pumpkin latte", nine));
        assertEquals("Sorry, pumpkin latte has sold out today.", new AppScreen(service).place("Priya", "pumpkin latte", nine));
    }
}
