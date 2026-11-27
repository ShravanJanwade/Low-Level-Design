package dailygrind.refunds;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Refunds")
class RefundDeskTest {
    private static final Instant NOW = Instant.parse("2026-11-21T09:00:00Z");

    private final RefundDesk desk = new RefundDesk(Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    @DisplayName("a recent sale is refunded")
    void recentSaleIsRefunded() {
        desk.record(sale("R-1", 900, Duration.ofHours(2)));
        assertEquals("Refunded 450 cents on receipt R-1", desk.refund(new RefundRequest("R-1", 450, false)));
    }

    @Test
    @DisplayName("an unknown receipt is refused")
    void unknownReceiptIsRefused() {
        assertEquals("Refused: no sale with receipt R-404", desk.refund(new RefundRequest("R-404", 450, false)));
    }

    @Test
    @DisplayName("a sale can be refunded only once")
    void refundedOnlyOnce() {
        desk.record(sale("R-1", 900, Duration.ofHours(2)));
        desk.refund(new RefundRequest("R-1", 450, false));
        assertEquals("Refused: receipt R-1 was already refunded", desk.refund(new RefundRequest("R-1", 450, false)));
    }

    @Test
    @DisplayName("a sale older than 24 hours is refused")
    void oldSaleIsRefused() {
        desk.record(sale("R-1", 900, Duration.ofHours(25)));
        assertEquals("Refused: the 24-hour refund window has passed", desk.refund(new RefundRequest("R-1", 450, false)));
    }

    @Test
    @DisplayName("a refund over 2000 cents needs a manager")
    void bigRefundNeedsAManager() {
        desk.record(sale("R-1", 4_500, Duration.ofHours(2)));
        assertEquals(
                "Refused: refunds over 2000 cents need a manager",
                desk.refund(new RefundRequest("R-1", 4_500, false)));
    }

    private static Sale sale(String receipt, long totalCents, Duration age) {
        return new Sale(receipt, totalCents, NOW.minus(age));
    }
}
