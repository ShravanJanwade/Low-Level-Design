package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("SalesLedger")
class SalesLedgerTest {
    @Test
    @DisplayName("the till and the delivery app record into one ledger")
    void bothRecordIntoOneLedger() {
        SalesLedger ledger = new SalesLedger();
        Drink latte = new Drink("Latte", 450);
        new Till(ledger).ring(latte);
        new DeliveryApp(ledger).accept(latte);
        assertEquals(2, ledger.total());
    }
}
