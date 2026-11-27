package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales")
class SalesTest {
    @Test
    @DisplayName("each drink counts its own sales")
    void eachDrinkCountsItsOwnSales() {
        Drink latte = new Drink("Latte", 450);
        Drink mocha = new Drink("Mocha", 500);
        new Till().ring(latte);
        new DeliveryApp().accept(latte);
        new Till().ring(mocha);
        assertEquals(2, latte.sold);
        assertEquals(1, mocha.sold);
    }
}
