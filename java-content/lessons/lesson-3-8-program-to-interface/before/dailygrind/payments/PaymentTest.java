package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking and refunding payments")
class PaymentTest {
    @Test
    @DisplayName("the till charges the terminal and keeps each approval code")
    void tillCharges() {
        Till till = new Till(new AcmeTerminal());
        till.checkout(450);
        till.checkout(500);
        assertEquals(List.of("ACME-1", "ACME-2"), till.approvals());
    }

    @Test
    @DisplayName("the refund desk refunds through the terminal")
    void refundDeskRefunds() {
        AcmeTerminal terminal = new AcmeTerminal();
        new RefundDesk().refund(terminal, "ACME-1", 450);
        assertEquals(List.of("refund 450 ACME-1"), terminal.log());
    }
}
