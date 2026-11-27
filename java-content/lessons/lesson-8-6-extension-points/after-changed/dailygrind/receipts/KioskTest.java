package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Kiosk")
class KioskTest {
    private final Kiosk kiosk = new Kiosk(Map.of("latte", 450L, "muffin", 300L), PaperReceipt::new);

    @Test
    @DisplayName("prints each item and the total")
    void itemsAndTotal() {
        assertEquals("latte 450\nmuffin 300\nTOTAL 750", kiosk.sell(List.of("latte", "muffin")));
    }

    @Test
    @DisplayName("starts a fresh receipt for every sale")
    void freshReceipt() {
        kiosk.sell(List.of("muffin"));

        assertEquals("latte 450\nTOTAL 450", kiosk.sell(List.of("latte")));
    }
}
