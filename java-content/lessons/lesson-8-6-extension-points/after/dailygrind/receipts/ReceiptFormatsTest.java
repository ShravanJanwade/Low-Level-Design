package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.function.Supplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ReceiptFormats")
class ReceiptFormatsTest {
    private final ReceiptFormats formats = new ReceiptFormats();

    @Test
    @DisplayName("hands out a new writer every time the maker is called")
    void freshWriters() {
        formats.register("paper", PaperReceipt::new);

        Supplier<ReceiptWriter> maker = formats.maker("paper");

        assertNotSame(maker.get(), maker.get());
    }

    @Test
    @DisplayName("rejects an unknown format and names the known ones")
    void unknownFormat() {
        formats.register("paper", PaperReceipt::new);
        formats.register("email", EmailReceipt::new);

        IllegalArgumentException e =
                assertThrows(IllegalArgumentException.class, () -> formats.maker("fax"));

        assertEquals("Unknown receipt format: fax. Known formats: [email, paper]", e.getMessage());
    }

    @Test
    @DisplayName("refuses to register the same name twice")
    void duplicateName() {
        formats.register("paper", PaperReceipt::new);

        assertThrows(
                IllegalArgumentException.class, () -> formats.register("paper", EmailReceipt::new));
    }
}
