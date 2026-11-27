package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift cards, hidden cases")
class GiftCardHiddenTest {
    @Test
    @DisplayName("a card remembers its code")
    void remembersItsCode() {
        assertEquals("GC-7", Card.sold("GC-7", 1_000).code());
    }

    @Test
    @DisplayName("a top-up past the 50,000-cent maximum is refused and changes nothing")
    void topUpPastTheMaximumIsRefused() {
        Card card = Card.sold("GC-1", 49_900);
        assertThrows(IllegalStateException.class, () -> card.topUp(200));
        assertEquals(49_900, card.balanceCents());
    }

    @Test
    @DisplayName("a card cannot be sold for zero cents")
    void cannotBeSoldForNothing() {
        assertThrows(IllegalArgumentException.class, () -> Card.sold("GC-1", 0));
    }

    @Test
    @DisplayName("paying the exact balance empties the card")
    void payingTheExactBalanceEmptiesTheCard() {
        Card card = Card.sold("GC-1", 450);
        card.pay(450);
        assertEquals(0, card.balanceCents());
    }

    @Test
    @DisplayName("a refused payment is not counted")
    void refusedPaymentIsNotCounted() {
        Card card = Card.sold("GC-1", 100);
        assertThrows(IllegalStateException.class, () -> card.pay(200));
        assertEquals(0, card.paymentCount());
    }

    @Test
    @DisplayName("a top-up of zero cents is refused")
    void zeroTopUpIsRefused() {
        Card card = Card.sold("GC-1", 1_000);
        assertThrows(IllegalArgumentException.class, () -> card.topUp(0));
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

        long balanceCents() {
            return ((Number) call("balanceCents")).longValue();
        }

        int paymentCount() {
            return ((Number) call("paymentCount")).intValue();
        }

        String code() {
            return (String) call("code");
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
