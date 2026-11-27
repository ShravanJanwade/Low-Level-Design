package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales exports, hidden cases")
class SalesExportHiddenTest {
    @Test
    @DisplayName("a single line exports a header and one row")
    void singleLine() {
        assertEquals("product,cups,cents\nFlat white,3,1350", new CsvExporter().export(List.of(new SalesLine("Flat white", 3, 1_350))));
    }

    @Test
    @DisplayName("the text total adds up every line")
    void totalAddsUp() {
        List<SalesLine> day = List.of(new SalesLine("Tea", 1, 199), new SalesLine("Scone", 1, 1), new SalesLine("Cookie", 2, 300));
        assertTrue(new TextExporter().export(day).endsWith("Total: $5.00"));
    }

    @Test
    @DisplayName("amounts under a dollar keep two digits of cents")
    void smallAmounts() {
        assertEquals("DAILY SALES\nMint: 1 cups, $0.05\nTotal: $0.05", new TextExporter().export(List.of(new SalesLine("Mint", 1, 5))));
    }

    @Test
    @DisplayName("exporting leaves the caller's list in its original order")
    void doesNotReorderTheCallersList() {
        List<SalesLine> day = new ArrayList<>(List.of(new SalesLine("Mocha", 1, 500), new SalesLine("Latte", 1, 450)));
        new CsvExporter().export(day);
        new TextExporter().export(day);
        assertEquals("Mocha", day.get(0).product());
    }

    @Test
    @DisplayName("an unmodifiable list can be exported")
    void unmodifiableList() {
        List<SalesLine> day = List.of(new SalesLine("Mocha", 1, 500), new SalesLine("Latte", 1, 450));
        assertEquals("product,cups,cents\nLatte,1,450\nMocha,1,500", new CsvExporter().export(day));
    }
}
