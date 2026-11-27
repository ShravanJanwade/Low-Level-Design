package dailygrind.receipts;

import java.util.List;

/** The kiosk wants one number for its screen, and the only way to get it is to print. */
public class Main {
    public static void main(String[] args) {
        ReceiptPrinter printer = new ReceiptPrinter();
        List<OrderLine> order = List.of(new OrderLine("latte", 450, 2), new OrderLine("croissant", 325, 1));

        printer.print(41, order); // the kiosk only wanted the total for its screen

        System.out.print(printer.print(41, order)); // Ana pays, and the till prints her receipt
        System.out.println("sales: 1, receipts filed: " + printer.receiptsFiled());
    }
}
