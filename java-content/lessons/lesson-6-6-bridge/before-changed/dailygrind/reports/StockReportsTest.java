package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Stock reports")
class StockReportsTest {
    private final List<Tally> stock = List.of(new Tally("Oat milk", 3), new Tally("Beans", 9));

    @Test
    @DisplayName("the text report flags items at or below the reorder level")
    void textReport() {
        assertEquals("STOCK\nOat milk (reorder): 3\nBeans: 9", new StockTextReport(stock).render());
    }

    @Test
    @DisplayName("the CSV report flags items at or below the reorder level")
    void csvReport() {
        assertEquals("item;count\nOat milk (reorder);3\nBeans;9", new StockCsvReport(stock).render());
    }
}
