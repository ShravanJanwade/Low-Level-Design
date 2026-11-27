package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StockReport")
class StockReportTest {
    @Test
    @DisplayName("flags items at or below the reorder level")
    void flagsLowStock() {
        Report report = new StockReport(new PlainTextFormat(), List.of(new Tally("Oat milk", 3), new Tally("Beans", 9)));
        assertEquals("STOCK\nOat milk (reorder): 3\nBeans: 9", report.render());
    }
}
