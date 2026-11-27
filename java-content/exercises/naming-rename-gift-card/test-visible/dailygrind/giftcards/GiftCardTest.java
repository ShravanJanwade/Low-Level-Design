package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift cards")
class GiftCardTest {
    @Test
    @DisplayName("a new gift card holds the amount it was sold for")
    void newCardHoldsItsAmount() {
        Card card = Card.sold("GC-1", 2_000);
        assertEquals(2_000, card.balanceCents());
    }

    @Test
    @DisplayName("topping up adds to the balance")
    void toppingUpAddsToTheBalance() {
        Card card = Card.sold("GC-1", 2_000);
        card.topUp(500);
        assertEquals(2_500, card.balanceCents());
    }

    @Test
    @DisplayName("paying takes the amount off the balance and counts the payment")
    void payingTakesTheAmountOff() {
        Card card = Card.sold("GC-1", 2_000);
        card.pay(450);
        assertEquals(1_550, card.balanceCents());
        assertEquals(1, card.paymentCount());
    }

    @Test
    @DisplayName("a card refuses a payment bigger than its balance and keeps its money")
    void refusesAPaymentBiggerThanItsBalance() {
        Card card = Card.sold("GC-1", 400);
        assertThrows(IllegalStateException.class, () -> card.pay(450));
        assertEquals(400, card.balanceCents());
    }

    @Test
    @DisplayName("a card can cover any amount up to its balance, and no more")
    void canCoverUpToItsBalance() {
        Card card = Card.sold("GC-1", 2_000);
        assertTrue(card.canCover(2_000));
        assertFalse(card.canCover(2_001));
    }

    /** Calls your GiftCard by name, so this test compiles before the rename. */
    private static final class Card {
        private final Object target;

        private Card(Object target) {
            this.target = target;
        }

        static Card sold(String code, long cents) {
            try {
                Class<?> type = Class.forName("dailygrind.giftcards.GiftCard");
                return new Card(type.getConstructor(String.class, long.class).newInstance(code, cents));
            } catch (ClassNotFoundException e) {
                return fail("Rename the class GcData to GiftCard, in package dailygrind.giftcards");
            } catch (NoSuchMethodException e) {
                return fail("Give GiftCard a public constructor GiftCard(String code, long balanceCents)");
            } catch (InvocationTargetException e) {
                throw unwrap(e);
            } catch (ReflectiveOperationException e) {
                return fail("Could not create a GiftCard: " + e);
            }
        }

        void topUp(long cents) {
            call("topUp", cents);
        }

        void pay(long cents) {
            call("pay", cents);
        }

        boolean canCover(long cents) {
            return (Boolean) call("canCover", cents);
        }

        long balanceCents() {
            return ((Number) call("balanceCents")).longValue();
        }

        int paymentCount() {
            return ((Number) call("paymentCount")).intValue();
        }

        private Object call(String name, long... cents) {
            Class<?>[] types = new Class<?>[cents.length];
            Object[] args = new Object[cents.length];
            for (int i = 0; i < cents.length; i++) {
                types[i] = long.class;
                args[i] = cents[i];
            }
            try {
                return target.getClass().getMethod(name, types).invoke(target, args);
            } catch (NoSuchMethodException e) {
                return fail("Give GiftCard a public method " + name + (cents.length == 0 ? "()" : "(long cents)"));
            } catch (InvocationTargetException e) {
                throw unwrap(e);
            } catch (IllegalAccessException e) {
                return fail("Make GiftCard." + name + " public");
            }
        }

        private static RuntimeException unwrap(InvocationTargetException e) {
            Throwable cause = e.getCause();
            return cause instanceof RuntimeException ? (RuntimeException) cause : new IllegalStateException(cause);
        }
    }
}
