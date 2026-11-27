package dailygrind.reports;

import java.util.List;

/** Prints two of today's four reports: one class for every report-and-format pair. */
public class Main {
    public static void main(String[] args) {
        List<Tally> sales = List.of(new Tally("Latte", 42), new Tally("Mocha", 17));
        List<Tally> stock = List.of(new Tally("Oat milk", 2), new Tally("Espresso beans", 9));

        System.out.println(new SalesTextReport(sales).render());
        System.out.println(new StockCsvReport(stock).render());
    }
}
