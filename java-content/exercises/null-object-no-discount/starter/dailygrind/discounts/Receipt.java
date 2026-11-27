package dailygrind.discounts;

/** Prints the discount line of a receipt. */
public final class Receipt {
    public String discountLine(Order order) {
        if (order.discount() == null) {
            return "Discount: none";
        }
        return "Discount: " + order.discount().label();
    }
}
