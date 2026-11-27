package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking payment")
class PaymentTest {
    @Test
    @DisplayName("cash pays no fee")
    void cashHasNoFee() {
        Till till = new Till();
        till.pay(1000, PaymentType.CASH);
        assertEquals(1000, till.takingsCents());
    }

    @Test
    @DisplayName("the card company keeps 2%, and at least 5 cents")
    void cardFee() {
        Till till = new Till();
        till.pay(1000, PaymentType.CARD);
        till.pay(100, PaymentType.CARD);
        assertEquals(980 + 95, till.takingsCents());
    }

    @Test
    @DisplayName("the wallet company keeps 1%")
    void walletFee() {
        Till till = new Till();
        till.pay(1000, PaymentType.MOBILE_WALLET);
        assertEquals(990, till.takingsCents());
    }

    @Test
    @DisplayName("the receipt names the way the customer paid")
    void receiptNamesPayment() {
        assertEquals("paid 450 by card", new ReceiptPrinter().line(450, PaymentType.CARD));
        assertEquals("paid 450 by mobile wallet", new ReceiptPrinter().line(450, PaymentType.MOBILE_WALLET));
    }
}
