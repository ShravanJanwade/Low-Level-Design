package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales per drink")
class PerDrinkSalesTest {
    @Test
    @DisplayName("counts each drink separately")
    void countsEachDrinkSeparately() {
        SalesLedger ledger = new SalesLedger();
        Drink latte = new Drink("Latte", 450);
        Drink mocha = new Drink("Mocha", 500);
        new Till(ledger).ring(latte);
        new DeliveryApp(ledger).accept(latte);
        new Till(ledger).ring(mocha);
        assertEquals(2, ledger.soldOf(latte));
        assertEquals(1, ledger.soldOf(mocha));
        assertEquals(3, ledger.total());
    }
}
