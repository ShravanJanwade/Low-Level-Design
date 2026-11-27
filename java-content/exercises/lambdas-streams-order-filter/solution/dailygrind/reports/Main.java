package dailygrind.reports;

import java.util.List;

/** Prints the manager's end-of-day reports. */
public class Main {
    public static void main(String[] args) {
        OrderReports reports = new OrderReports(List.of(
                new Order("Ana", "latte", 450, true),
                new Order("Ben", "oat latte", 2_400, false),
                new Order("Chloe", "mocha", 520, false),
                new Order("Ben", "cookie", 700, false)));
        System.out.println("Biggest order: " + reports.biggestFirst().get(0).customer());
        System.out.println("Paid orders: " + reports.paidOrders().size());
        System.out.println("Customers to chase: " + reports.customersToChase(500));
    }
}
