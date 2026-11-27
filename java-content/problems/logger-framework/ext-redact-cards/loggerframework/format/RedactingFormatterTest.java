package loggerframework.format;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.model.Level;
import loggerframework.model.LogRecord;

@DisplayName("Masking card numbers")
class RedactingFormatterTest {
    private static final Instant NINE = Instant.parse("2026-03-02T09:00:00Z");

    @Test
    @DisplayName("a card number is masked down to its last four digits")
    void masksCards() {
        LogRecord record = new LogRecord(NINE, Level.ERROR, "payments", "till-1", "Card 4242424242424242 declined");

        String line = new RedactingFormatter(new TextFormatter()).format(record);

        assertEquals("2026-03-02T09:00:00Z ERROR [till-1] payments: Card ****4242 declined", line);
    }

    @Test
    @DisplayName("short numbers, such as order numbers, are left alone")
    void leavesShortNumbers() {
        LogRecord record = new LogRecord(NINE, Level.INFO, "checkout", "till-1", "Order 1234567 placed");

        String line = new RedactingFormatter(new TextFormatter()).format(record);

        assertTrue(line.endsWith("Order 1234567 placed"), line);
    }

    @Test
    @DisplayName("masking works around any format, JSON included")
    void wrapsJson() {
        LogRecord record = new LogRecord(NINE, Level.ERROR, "payments", "till-1", "Card 5555555555554444 declined");

        String line = new RedactingFormatter(new JsonFormatter()).format(record);

        assertTrue(line.endsWith("\"message\":\"Card ****4444 declined\"}"), line);
    }
}
