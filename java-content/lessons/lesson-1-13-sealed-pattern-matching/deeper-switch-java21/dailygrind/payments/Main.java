package dailygrind.payments;

import java.util.List;

/** Runs the Java 21 printer over every kind of result, including a large pending payment. */
public class Main {
    public static void main(String[] args) {
        ReceiptPrinter printer = new ReceiptPrinter();
        List<PaymentResult> results = List.of(
                new Approved(450, "R-1001"),
                new Declined(520, "card expired"),
                new Pending(2_400, "P-77"),
                new Pending(12_000, "P-78"));
        for (PaymentResult result : results) {
            System.out.println(printer.line(result));
        }
    }
}
