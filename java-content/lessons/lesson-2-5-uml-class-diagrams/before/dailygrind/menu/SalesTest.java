package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales")
class SalesTest {
    @Test
    @DisplayName("the till and the delivery app both count sales")
    void bothCountSales() {
        Drink.sold = 0; // static state outlives each test, so reset it first
        Drink latte = new Drink("Latte", 450);
        new Till().ring(latte);
        new DeliveryApp().accept(latte);
        assertEquals(2, Drink.sold);
    }
}
