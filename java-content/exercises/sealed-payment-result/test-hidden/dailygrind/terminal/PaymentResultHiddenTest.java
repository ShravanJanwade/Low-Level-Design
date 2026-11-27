package dailygrind.terminal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Payment results, hidden cases")
class PaymentResultHiddenTest {
    @Test
    @DisplayName("Approved rejects a missing receipt id")
    void approvedNeedsReceiptId() {
        assertThrows(NullPointerException.class, () -> outcome("Approved", 450L, null));
    }

    @Test
    @DisplayName("Declined rejects a missing reason")
    void declinedNeedsReason() {
        assertThrows(NullPointerException.class, () -> outcome("Declined", 450L, null));
    }

    @Test
    @DisplayName("Pending rejects a missing reference")
    void pendingNeedsReference() {
        assertThrows(NullPointerException.class, () -> outcome("Pending", 450L, null));
    }

    @Test
    @DisplayName("an outcome rejects a negative amount")
    void negativeAmount() {
        assertThrows(IllegalArgumentException.class, () -> outcome("Approved", -1L, "R-1"));
    }

    @Test
    @DisplayName("only Approved lets the barista start the drink")
    void onlyApprovedCanBrew() {
        assertTrue(outcome("Approved", 450L, "R-1").canBrew());
        assertFalse(outcome("Declined", 450L, "card expired").canBrew());
        assertFalse(outcome("Pending", 450L, "P-1").canBrew());
    }

    @Test
    @DisplayName("two outcomes with the same data are equal")
    void equalByValue() {
        assertEquals(outcome("Pending", 450L, "P-1"), outcome("Pending", 450L, "P-1"));
    }

    @Test
    @DisplayName("the terminal numbers its receipts in order")
    void receiptsInOrder() {
        CardTerminal terminal = new CardTerminal();
        Receipts receipts = new Receipts();
        receipts.line(terminal.charge("4111111111111111", 450));
        assertEquals("Paid 520 cents, receipt R-1002", receipts.line(terminal.charge("4111111111111111", 520)));
    }

    /** Builds one of your records by name, so these tests compile before the records exist. */
    private static PaymentResult outcome(String name, Object... components) {
        Class<?> type;
        try {
            type = Class.forName("dailygrind.terminal." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a record named " + name + " in the dailygrind.terminal package");
        }
        RecordComponent[] parts = type.getRecordComponents();
        if (parts == null) {
            return fail("Make " + name + " a record");
        }
        Class<?>[] types = Arrays.stream(parts).map(RecordComponent::getType).toArray(Class<?>[]::new);
        try {
            Object result = type.getDeclaredConstructor(types).newInstance(components);
            if (result instanceof PaymentResult paymentResult) {
                return paymentResult;
            }
            return fail(name + " must implement PaymentResult");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException failure) {
                throw failure;
            }
            return fail(name + " threw " + e.getCause());
        } catch (ReflectiveOperationException | IllegalArgumentException e) {
            return fail(name + " needs the components (long amountCents, String ...) in that order");
        }
    }
}
