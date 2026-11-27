package dailygrind.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderReports, hidden cases")
class OrderReportsHiddenTest {
    @Test
    @DisplayName("customersToChase is empty when every order is paid")
    void everyonePaid() {
        OrderReports reports = new OrderReports(List.of(new Order("Ana", "latte", 450, true)));
        assertEquals(List.of(), reports.customersToChase(0));
    }

    @Test
    @DisplayName("customersToChase ignores a big order that is already paid")
    void bigPaidOrder() {
        OrderReports reports = new OrderReports(List.of(
                new Order("Zoe", "catering box", 9_000, true),
                new Order("Ana", "latte", 450, false)));
        assertEquals(List.of("Ana"), reports.customersToChase(100));
    }

    @Test
    @DisplayName("customersToChase with 0 lists every customer who owes money")
    void zeroAmount() {
        OrderReports reports = new OrderReports(List.of(
                new Order("Eli", "water", 0, false),
                new Order("Ana", "latte", 450, false)));
        assertEquals(List.of("Ana", "Eli"), reports.customersToChase(0));
    }

    @Test
    @DisplayName("biggestFirst keeps the original order for equal totals")
    void stableSort() {
        Order first = new Order("Ana", "latte", 500, true);
        Order second = new Order("Ben", "mocha", 500, false);
        Order small = new Order("Chloe", "espresso", 300, true);
        assertEquals(List.of(first, second, small), new OrderReports(List.of(small, first, second)).biggestFirst());
    }

    @Test
    @DisplayName("the reports ignore later changes to the list they were given")
    void copiesTheList() {
        List<Order> orders = new ArrayList<>(List.of(new Order("Ana", "latte", 450, true)));
        OrderReports reports = new OrderReports(orders);
        orders.add(new Order("Ben", "mocha", 520, true));
        assertEquals(1, reports.paidOrders().size());
    }
}
