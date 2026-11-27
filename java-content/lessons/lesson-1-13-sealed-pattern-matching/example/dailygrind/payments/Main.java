package dailygrind.payments;

import java.util.List;

/** Prints a receipt line and the barista's next step for each kind of payment result. */
public class Main {
    public static void main(String[] args) {
        List<PaymentResult> results = List.of(
                new Approved(450, "R-1001"),
                new Declined(520, DeclineReason.CARD_EXPIRED),
                new Pending(2_400, "P-77"));

        ReceiptPrinter printer = new ReceiptPrinter();
        for (PaymentResult result : results) {
            System.out.println(printer.line(result) + " -> " + result.nextStep());
        }
    }
}
