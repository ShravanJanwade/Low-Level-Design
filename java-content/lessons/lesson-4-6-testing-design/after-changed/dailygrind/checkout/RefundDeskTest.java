package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Refunds")
class RefundDeskTest {
    private final FakeGateway gateway = new FakeGateway();

    @Test
    @DisplayName("a refund goes back through the gateway")
    void refund() {
        RefundDesk desk = new RefundDesk(gateway);

        String receipt = desk.refund("FAKE-1", 450);

        assertEquals("REFUNDED 450 (FAKE-1)", receipt);
        assertEquals(List.of("FAKE-1"), gateway.refunds());
    }
}
