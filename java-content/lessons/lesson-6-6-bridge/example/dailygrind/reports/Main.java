package dailygrind.reports;

import java.util.List;

/** Pairs two reports with two formats: four combinations from four classes. */
public class Main {
    public static void main(String[] args) {
        List<Tally> sales = List.of(new Tally("Latte", 42), new Tally("Mocha", 17));
        List<Tally> stock = List.of(new Tally("Oat milk", 2), new Tally("Espresso beans", 9));
        ReportFormat screen = new PlainTextFormat();
        ReportFormat spreadsheet = new CsvFormat();

        System.out.println(new SalesReport(screen, sales).render());
        System.out.println(new SalesReport(spreadsheet, sales).render());
        System.out.println(new StockReport(spreadsheet, stock).render());
    }
}
