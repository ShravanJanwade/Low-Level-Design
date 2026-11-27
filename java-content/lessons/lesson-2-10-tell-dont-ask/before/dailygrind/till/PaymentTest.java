package dailygrind.till;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking payment")
class PaymentTest {
    @Test
    @DisplayName("the till takes the amount from the wallet")
    void tillCharges() {
        Customer ana = new Customer("Ana", new Wallet(500));
        new Till().charge(ana, 450);
        assertEquals(50, ana.getWallet().getBalanceCents());
    }

    @Test
    @DisplayName("the kiosk declines when the wallet is short")
    void kioskDeclines() {
        Customer ana = new Customer("Ana", new Wallet(100));
        assertThrows(IllegalStateException.class, () -> new Kiosk().sell(ana, 250));
        assertEquals(100, ana.getWallet().getBalanceCents());
    }
}
