package dailygrind.discounts;

/** Happy hour: 50 cents off every drink. */
public final class HappyHourDiscount implements Discount {
    private static final long CENTS_OFF_PER_DRINK = 50;

    @Override
    public String name() {
        return "happy hour";
    }

    @Override
    public long amountOffCents(Order order) {
        return order.quantityOf(Category.DRINK) * CENTS_OFF_PER_DRINK;
    }
}
