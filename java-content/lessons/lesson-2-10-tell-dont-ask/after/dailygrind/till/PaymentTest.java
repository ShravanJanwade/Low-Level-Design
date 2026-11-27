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
        Wallet wallet = new Wallet(500);
        new Till().charge(new Customer("Ana", wallet), 450);
        assertEquals(50, wallet.balanceCents());
    }

    @Test
    @DisplayName("the kiosk declines when the wallet is short")
    void kioskDeclines() {
        Wallet wallet = new Wallet(100);
        Customer ana = new Customer("Ana", wallet);
        assertThrows(IllegalStateException.class, () -> new Kiosk().sell(ana, 250));
        assertEquals(100, wallet.balanceCents());
    }
}
