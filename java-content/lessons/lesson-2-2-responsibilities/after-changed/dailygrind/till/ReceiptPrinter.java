package dailygrind.till;

/** Prints the bill. The order knows its own total, so the printer only asks. */
public final class ReceiptPrinter {
    public String print(Order order) {
        return order.customer() + " pays " + order.totalCents() + " cents";
    }
}
