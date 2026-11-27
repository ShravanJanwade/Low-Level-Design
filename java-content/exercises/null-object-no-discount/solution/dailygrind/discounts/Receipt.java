package dailygrind.discounts;

/** Prints the discount line of a receipt. */
public final class Receipt {
    public String discountLine(Order order) {
        return "Discount: " + order.discount().label();
    }
}
