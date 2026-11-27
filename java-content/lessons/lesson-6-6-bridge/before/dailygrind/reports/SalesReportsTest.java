package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales reports")
class SalesReportsTest {
    private final List<Tally> sales = List.of(new Tally("Latte", 2), new Tally("Mocha", 1));

    @Test
    @DisplayName("the text report lists each drink and the total cups")
    void textReport() {
        assertEquals("SALES\nLatte: 2\nMocha: 1\nTotal: 3", new SalesTextReport(sales).render());
    }

    @Test
    @DisplayName("the CSV report lists each drink and the total cups")
    void csvReport() {
        assertEquals("item,count\nLatte,2\nMocha,1\nTotal,3", new SalesCsvReport(sales).render());
    }
}
