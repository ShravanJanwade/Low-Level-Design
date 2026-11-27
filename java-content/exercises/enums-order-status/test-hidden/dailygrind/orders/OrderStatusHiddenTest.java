package dailygrind.orders;

import static dailygrind.orders.OrderStatus.BREWING;
import static dailygrind.orders.OrderStatus.CANCELLED;
import static dailygrind.orders.OrderStatus.COLLECTED;
import static dailygrind.orders.OrderStatus.PAID;
import static dailygrind.orders.OrderStatus.PLACED;
import static dailygrind.orders.OrderStatus.READY;
import static dailygrind.orders.OrderStatus.REFUNDED;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.EnumSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order status transitions, hidden cases")
class OrderStatusHiddenTest {
    @Test
    @DisplayName("a ready drink can only be collected")
    void ready() {
        assertEquals(EnumSet.of(COLLECTED), READY.allowedNext());
    }

    @Test
    @DisplayName("final statuses allow no next status")
    void finalsAllowNothing() {
        assertTrue(COLLECTED.allowedNext().isEmpty());
        assertTrue(CANCELLED.allowedNext().isEmpty());
        assertTrue(REFUNDED.allowedNext().isEmpty());
    }

    @Test
    @DisplayName("no status can move to itself")
    void noSelfMoves() {
        for (OrderStatus status : OrderStatus.values()) {
            assertFalse(status.canMoveTo(status), status + " should not move to itself");
        }
    }

    @Test
    @DisplayName("canMoveTo(null) is false")
    void nullIsNotAStatus() {
        assertFalse(PLACED.canMoveTo(null));
    }

    @Test
    @DisplayName("changing the returned set does not change the rules")
    void returnedSetIsSafe() {
        try {
            PLACED.allowedNext().add(COLLECTED);
        } catch (UnsupportedOperationException readOnly) {
            // A read-only set is a fine answer too.
        }
        assertFalse(PLACED.canMoveTo(COLLECTED));
    }

    @Test
    @DisplayName("isFinal agrees with allowedNext for every status")
    void finalMatchesAllowedNext() {
        for (OrderStatus status : OrderStatus.values()) {
            assertEquals(status.allowedNext().isEmpty(), status.isFinal(), status.name());
        }
    }

    @Test
    @DisplayName("a refunded order cannot be brewed")
    void refundedCannotBrew() {
        Order order = new Order("B-09");
        order.moveTo(PAID);
        order.moveTo(REFUNDED);
        assertThrows(IllegalStateException.class, () -> order.moveTo(BREWING));
        assertEquals(REFUNDED, order.status());
    }

    @Test
    @DisplayName("the error message names both statuses")
    void messageNamesBothStatuses() {
        Order order = new Order("B-10");
        IllegalStateException e =
                assertThrows(IllegalStateException.class, () -> order.moveTo(READY));
        assertTrue(e.getMessage().contains("PLACED"), e.getMessage());
        assertTrue(e.getMessage().contains("READY"), e.getMessage());
    }

    @Test
    @DisplayName("moving to null is rejected and leaves the status unchanged")
    void nullMove() {
        Order order = new Order("B-11");
        assertThrows(RuntimeException.class, () -> order.moveTo(null));
        assertEquals(PLACED, order.status());
    }
}
