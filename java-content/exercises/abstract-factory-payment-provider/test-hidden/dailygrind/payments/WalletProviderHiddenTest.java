package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("WalletProvider, more cases")
class WalletProviderHiddenTest {
    @Test
    @DisplayName("rejects a wallet id that is too short")
    void rejectsShortId() {
        assertFalse(provider().validator().isValid("W123"));
    }

    @Test
    @DisplayName("refuses to refund a card transaction")
    void refusesCardRefund() {
        assertThrows(IllegalArgumentException.class, () -> provider().refunder().refund("CARD-1234-450", 450));
    }

    @Test
    @DisplayName("rejects a charge of zero cents")
    void rejectsZeroCharge() {
        assertThrows(IllegalArgumentException.class, () -> provider().client().charge("W12345678", 0));
    }

    @Test
    @DisplayName("lets the desk turn away a card number when it works with wallet parts")
    void deskRejectsCardNumber() {
        PaymentDesk desk = new PaymentDesk(provider());
        assertThrows(IllegalArgumentException.class, () -> desk.pay("4000123412341234", 450));
    }

    @Test
    @DisplayName("lets the desk refund a wallet payment it took")
    void deskRefundsWalletPayment() {
        PaymentDesk desk = new PaymentDesk(provider());
        String charge = desk.pay("W98765432", 450);
        assertEquals("Refunded 450 cents to wallet for WAL-W98765432-450", desk.refund(charge, 450));
    }

    @Test
    @DisplayName("keeps card payments working")
    void cardsStillWork() {
        assertEquals("CARD-1234-450", new PaymentDesk(new CardProvider()).pay("4000123412341234", 450));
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
