package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderReports")
class OrderReportsTest {
    private static final Order ANA = new Order("Ana", "latte", 450, true);
    private static final Order BEN = new Order("Ben", "oat latte", 2_400, false);
    private static final Order CHLOE = new Order("Chloe", "mocha", 520, false);
    private static final Order BEN_AGAIN = new Order("Ben", "cookie", 700, false);
    private static final Order DEV = new Order("Dev", "espresso", 300, false);

    private final OrderReports reports = new OrderReports(List.of(ANA, BEN, CHLOE, BEN_AGAIN, DEV));

    @Test
    @DisplayName("biggestFirst sorts the orders from the biggest total to the smallest")
    void biggestFirst() {
        assertEquals(List.of(BEN, BEN_AGAIN, CHLOE, ANA, DEV), reports.biggestFirst());
    }

    @Test
    @DisplayName("paidOrders keeps only the paid orders")
    void paidOrders() {
        assertEquals(List.of(ANA), reports.paidOrders());
    }

    @Test
    @DisplayName("customersToChase lists each unpaid customer once, from A to Z")
    void customersToChase() {
        assertEquals(List.of("Ben", "Chloe", "Dev"), reports.customersToChase(300));
    }

    @Test
    @DisplayName("customersToChase includes an order of exactly the amount and skips smaller ones")
    void exactAmount() {
        assertEquals(List.of("Ben", "Chloe"), reports.customersToChase(520));
    }
}
