package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BillCalculator")
class BillCalculatorTest {
    private final BillCalculator calculator = new BillCalculator();

    @Test
    @DisplayName("adds up every line of the order")
    void addsUpLines() {
        Bill bill = calculator.bill(List.of(new OrderLine("latte", 450, 2), new OrderLine("croissant", 325, 1)));
        assertEquals(1225, bill.subtotalCents());
    }

    @Test
    @DisplayName("adds 8% tax, rounded to the nearest cent")
    void addsTax() {
        Bill bill = calculator.bill(List.of(new OrderLine("cookie", 195, 1)));
        assertEquals(16, bill.taxCents());
        assertEquals(211, bill.totalCents());
    }
}
