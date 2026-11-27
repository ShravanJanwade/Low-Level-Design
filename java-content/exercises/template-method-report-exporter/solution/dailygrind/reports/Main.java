package dailygrind.reports;

import java.util.List;

/** Exports one day of sales in both formats. */
public class Main {
    public static void main(String[] args) {
        List<SalesLine> day = List.of(
                new SalesLine("Latte", 12, 5_400),
                new SalesLine("Americano", 9, 2_700),
                new SalesLine("Mocha", 4, 2_000));
        System.out.println(new CsvExporter().export(day));
        System.out.println();
        System.out.println(new TextExporter().export(day));
    }
}
