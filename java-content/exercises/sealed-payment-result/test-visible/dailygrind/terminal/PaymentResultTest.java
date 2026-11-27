package dailygrind.terminal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Payment results")
class PaymentResultTest {
    private static final String GOOD_CARD = "4111111111111111";
    private static final String EMPTY_CARD = "4111111111110000";
    private static final String SLOW_BANK_CARD = "4111111111119999";

    private final CardTerminal terminal = new CardTerminal();
    private final Receipts receipts = new Receipts();

    @Test
    @DisplayName("an approved payment prints its receipt id")
    void approved() {
        assertEquals("Paid 450 cents, receipt R-1001", receipts.line(terminal.charge(GOOD_CARD, 450)));
    }

    @Test
    @DisplayName("a declined payment prints its reason")
    void declined() {
        assertEquals("Declined: insufficient funds", receipts.line(terminal.charge(EMPTY_CARD, 450)));
    }

    @Test
    @DisplayName("a pending payment prints its reference")
    void pending() {
        assertEquals("Pending, reference P-9999", receipts.line(terminal.charge(SLOW_BANK_CARD, 450)));
    }

    @Test
    @DisplayName("only an approved payment lets the barista start the drink")
    void canBrew() {
        assertTrue(terminal.charge(GOOD_CARD, 450).canBrew());
        assertFalse(terminal.charge(EMPTY_CARD, 450).canBrew());
        assertFalse(terminal.charge(SLOW_BANK_CARD, 450).canBrew());
    }
}
