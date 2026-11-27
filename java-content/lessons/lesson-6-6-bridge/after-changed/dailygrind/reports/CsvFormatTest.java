package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CsvFormat")
class CsvFormatTest {
    private final ReportFormat csv = new CsvFormat();

    @Test
    @DisplayName("opens with a row that names the columns")
    void headerRow() {
        assertEquals("item;count", csv.title("Sales"));
    }

    @Test
    @DisplayName("separates the label and the count with a semicolon")
    void row() {
        assertEquals("Latte;2", csv.row("Latte", 2));
    }
}
