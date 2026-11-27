package dailygrind.rewards;

/** try-with-resources closes the printer before the catch block runs; below it, the classic form. */
public class Main {
    public static void main(String[] args) {
        StampCard card = new StampCard("C-42", 7);
        try (ReceiptPrinter printer = new ReceiptPrinter()) {
            printer.print("free drink for C-42");
            card.redeemFreeDrink();
        } catch (NotEnoughStampsException e) {
            System.out.println("till: " + e.getMessage());
        }

        ReceiptPrinter classic = new ReceiptPrinter(); // before Java 7
        try {
            classic.print("receipt for C-43");
        } finally {
            classic.close();
        }
    }
}
