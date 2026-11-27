package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("WalletProvider")
class WalletProviderTest {
    @Test
    @DisplayName("accepts a wallet id: the letter W and eight digits")
    void acceptsWalletId() {
        assertTrue(provider().validator().isValid("W12345678"));
    }

    @Test
    @DisplayName("rejects a card number as a wallet id")
    void rejectsCardNumber() {
        assertFalse(provider().validator().isValid("4000123412341234"));
    }

    @Test
    @DisplayName("charges a wallet and returns a WAL- transaction id")
    void chargesWallet() {
        assertEquals("WAL-W12345678-450", provider().client().charge("W12345678", 450));
    }

    @Test
    @DisplayName("refunds a wallet charge")
    void refundsWalletCharge() {
        assertEquals(
                "Refunded 450 cents to wallet for WAL-W12345678-450",
                provider().refunder().refund("WAL-W12345678-450", 450));
    }

    @Test
    @DisplayName("lets PaymentDesk take a wallet payment with no change to the desk")
    void deskTakesWalletPayment() {
        assertEquals("WAL-W12345678-450", new PaymentDesk(provider()).pay("W12345678", 450));
    }

    /** Creates your WalletProvider by name, so these tests compile before the class exists. */
    private static PaymentProvider provider() {
        try {
            Object provider = Class.forName("dailygrind.payments.WalletProvider")
                    .getDeclaredConstructor()
                    .newInstance();
            if (provider instanceof PaymentProvider wallet) {
                return wallet;
            }
            return fail("WalletProvider must implement PaymentProvider");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named WalletProvider in the dailygrind.payments package");
        } catch (ReflectiveOperationException e) {
            return fail("WalletProvider needs a public constructor that takes no arguments");
        }
    }
}
