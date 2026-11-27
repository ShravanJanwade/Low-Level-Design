package dailygrind.payments;

/** Prints receipt lines for three results, including one the class allows but makes no sense. */
public class Main {
    public static void main(String[] args) {
        ReceiptPrinter printer = new ReceiptPrinter();
        System.out.println(printer.line(new PaymentResult("APPROVED", 450, "R-1001", null, null)));
        System.out.println(printer.line(new PaymentResult("DECLINED", 520, null, "card expired", null)));
        System.out.println(printer.line(new PaymentResult("APPROVED", 300, null, "card expired", null)));
        System.out.println(printer.line(new PaymentResult("NEEDS_VERIFICATION", 2_400, null, null, null)));
    }
}
