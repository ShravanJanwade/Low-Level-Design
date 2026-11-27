package dailygrind.discounts;

/** Staff get 10% off the whole order, rounded down. */
public final class StaffDiscount implements Discount {
    private static final int PERCENT_OFF = 10;

    @Override
    public String name() {
        return "staff";
    }

    @Override
    public long amountOffCents(Order order) {
        return order.subtotalCents() * PERCENT_OFF / 100;
    }
}
