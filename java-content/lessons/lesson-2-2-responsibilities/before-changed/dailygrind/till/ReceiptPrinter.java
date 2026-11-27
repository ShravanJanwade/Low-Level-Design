package dailygrind.till;

/** Prints the bill. It adds up the lines itself, because Order cannot. */
public class ReceiptPrinter {
    public String print(Order order) {
        long total = 0;
        for (OrderLine line : order.getLines()) {
            total += line.getItem().basePriceCents() + line.getSize().extraCents();
        }
        if (order.getLines().size() >= 5) {
            total = total * 90 / 100;
        }
        return order.getCustomer() + " pays " + total + " cents";
    }
}
