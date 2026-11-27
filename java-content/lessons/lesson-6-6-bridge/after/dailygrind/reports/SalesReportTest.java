package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("SalesReport")
class SalesReportTest {
    @Test
    @DisplayName("lists each drink and the total cups")
    void listsDrinksAndTotal() {
        Report report = new SalesReport(new PlainTextFormat(), List.of(new Tally("Latte", 2), new Tally("Mocha", 1)));
        assertEquals("SALES\nLatte: 2\nMocha: 1\nTotal: 3", report.render());
    }
}
