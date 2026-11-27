package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The station branch's Zappy reader")
class ZappyTerminalTest {
    @Test
    @DisplayName("the till charges a Zappy terminal and keeps its approval code")
    void tillChargesZappy() {
        Till till = new Till(new ZappyTerminal());
        till.checkout(450);
        assertEquals(List.of("Z0001"), till.approvals());
    }

    @Test
    @DisplayName("the refund desk refunds through a Zappy terminal")
    void refundDeskRefundsZappy() {
        ZappyTerminal terminal = new ZappyTerminal();
        new RefundDesk().refund(terminal, "Z0001", 450);
        assertEquals(List.of("Z0001 450"), terminal.refunds());
    }
}
