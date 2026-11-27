package dailygrind.receipt;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Receipt")
class ReceiptTest {
    @Test
    @DisplayName("prints a latte at 4 dollars 50")
    void printsDollarsAndCents() {
        Receipt receipt = new Receipt();

        String line = receipt.line("Latte", 450);

        assertEquals("Latte $4.50", line);
    }

    @Test
    @DisplayName("keeps two digits for the cents")
    void keepsTwoDigits() {
        assertEquals("Water $1.05", new Receipt().line("Water", 105));
    }
}
