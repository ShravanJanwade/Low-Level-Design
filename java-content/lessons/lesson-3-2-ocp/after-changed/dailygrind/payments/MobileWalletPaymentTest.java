package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Mobile wallet payments")
class MobileWalletPaymentTest {
    @Test
    @DisplayName("the wallet company keeps 1%")
    void walletFee() {
        Till till = new Till();
        till.pay(1000, new MobileWalletPayment());
        assertEquals(990, till.takingsCents());
    }

    @Test
    @DisplayName("the receipt names the mobile wallet")
    void receiptNamesWallet() {
        assertEquals("paid 450 by mobile wallet", new ReceiptPrinter().line(450, new MobileWalletPayment()));
    }
}
