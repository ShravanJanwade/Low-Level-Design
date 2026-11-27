package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Kiosk")
class KioskTest {
    @Test
    @DisplayName("shows the total with 8% tax, rounded down")
    void showsTotal() {
        assertEquals(210, new Kiosk().totalCents(List.of(new OrderLine("cookie", 195, 1))));
    }
}
