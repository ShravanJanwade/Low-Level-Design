package dailygrind.receipts;

/** The same two checkouts, each given its receipt maker instead of subclassing Checkout. */
public class Main {
    public static void main(String[] args) {
        Checkout counter = new Checkout(PrintedReceipt::new);
        Checkout app = new Checkout(total -> new EmailReceipt("ana@example.com", total));
        System.out.println(counter.finish(450));
        System.out.println(app.finish(450));
    }
}
