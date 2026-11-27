package dailygrind.payments;

/** Two customers, two ways to pay. It works, as long as nobody invents a third way. */
public class Main {
    public static void main(String[] args) {
        Till till = new Till();
        ReceiptPrinter printer = new ReceiptPrinter();

        till.pay(1000, PaymentType.CASH);
        System.out.println(printer.line(1000, PaymentType.CASH));
        till.pay(1000, PaymentType.CARD);
        System.out.println(printer.line(1000, PaymentType.CARD));
        System.out.println("takings after fees: " + till.takingsCents());
    }
}
