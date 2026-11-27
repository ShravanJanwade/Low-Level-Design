package dailygrind.refunds;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Refunds, hidden cases")
class RefundDeskHiddenTest {
    private static final Instant NOW = Instant.parse("2026-11-21T09:00:00Z");

    private final RefundDesk desk = new RefundDesk(Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    @DisplayName("a manager can approve a refund over 2000 cents")
    void managerApprovesABigRefund() {
        desk.record(sale("R-1", 4_500, Duration.ofHours(2)));
        assertEquals("Refunded 4500 cents on receipt R-1", desk.refund(new RefundRequest("R-1", 4_500, true)));
    }

    @Test
    @DisplayName("a sale exactly 24 hours old is still inside the window")
    void exactlyTwentyFourHoursIsInside() {
        desk.record(sale("R-1", 900, Duration.ofHours(24)));
        assertEquals("Refunded 900 cents on receipt R-1", desk.refund(new RefundRequest("R-1", 900, false)));
    }

    @Test
    @DisplayName("a refund larger than the sale is refused")
    void refundLargerThanTheSale() {
        desk.record(sale("R-1", 900, Duration.ofHours(2)));
        assertEquals("Refused: the amount must be 1 to 900 cents", desk.refund(new RefundRequest("R-1", 901, false)));
    }

    @Test
    @DisplayName("a zero-cent refund is refused")
    void zeroCentRefund() {
        desk.record(sale("R-1", 900, Duration.ofHours(2)));
        assertEquals("Refused: the amount must be 1 to 900 cents", desk.refund(new RefundRequest("R-1", 0, false)));
    }

    @Test
    @DisplayName("a refused request leaves the sale free to be refunded later")
    void refusedRequestChangesNothing() {
        desk.record(sale("R-1", 4_500, Duration.ofHours(2)));
        desk.refund(new RefundRequest("R-1", 4_500, false));
        assertEquals("Refunded 1500 cents on receipt R-1", desk.refund(new RefundRequest("R-1", 1_500, false)));
    }

    @Test
    @DisplayName("a sale that is already refunded and too old says it was already refunded")
    void checksRunInTheSameOrder() {
        Sale refunded = sale("R-1", 900, Duration.ofDays(3));
        refunded.markRefunded();
        desk.record(refunded);
        assertEquals("Refused: receipt R-1 was already refunded", desk.refund(new RefundRequest("R-1", 900, false)));
    }

    private static Sale sale(String receipt, long totalCents, Duration age) {
        return new Sale(receipt, totalCents, NOW.minus(age));
    }
}
