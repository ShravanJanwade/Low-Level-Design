package dailygrind.payments;

import java.util.List;

/** Three customers, three ways to pay, and a till that was written before the third one existed. */
public class Main {
    public static void main(String[] args) {
        Till till = new Till();
        ReceiptPrinter printer = new ReceiptPrinter();
        List<PaymentMethod> methods = List.of(new CashPayment(), new CardPayment(), new MobileWalletPayment());

        for (PaymentMethod method : methods) {
            till.pay(1000, method);
            System.out.println(printer.line(1000, method));
        }
        System.out.println("takings after fees: " + till.takingsCents());
    }
}
