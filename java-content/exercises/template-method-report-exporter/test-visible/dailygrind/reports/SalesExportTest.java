package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales exports")
class SalesExportTest {
    private static final List<SalesLine> DAY = List.of(
            new SalesLine("Latte", 12, 5_400),
            new SalesLine("Americano", 9, 2_700),
            new SalesLine("Mocha", 4, 2_000));

    @Test
    @DisplayName("the CSV export starts with its header and lists products in alphabetical order")
    void csvSortedByProduct() {
        assertEquals(
                String.join("\n", "product,cups,cents", "Americano,9,2700", "Latte,12,5400", "Mocha,4,2000"),
                new CsvExporter().export(DAY));
    }

    @Test
    @DisplayName("the text export shows dollars and ends with the day's total")
    void textEndsWithTotal() {
        assertEquals(
                String.join(
                        "\n",
                        "DAILY SALES",
                        "Americano: 9 cups, $27.00",
                        "Latte: 12 cups, $54.00",
                        "Mocha: 4 cups, $20.00",
                        "Total: $101.00"),
                new TextExporter().export(DAY));
    }

    @Test
    @DisplayName("the CSV export has no total line")
    void csvHasNoTotal() {
        assertFalse(new CsvExporter().export(DAY).contains("Total"));
    }

    @Test
    @DisplayName("both formats reject a day with no sales")
    void emptyDayIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> new CsvExporter().export(List.of()));
        assertThrows(IllegalArgumentException.class, () -> new TextExporter().export(List.of()));
    }
}
