package dailygrind.discounts;

/** A drink with a pastry is a meal deal: 100 cents off for every drink-and-pastry pair. */
public final class MealDealDiscount implements Discount {
    private static final long CENTS_OFF_PER_DEAL = 100;

    @Override
    public String name() {
        return "meal deal";
    }

    @Override
    public long amountOffCents(Order order) {
        int deals = Math.min(order.quantityOf(Category.DRINK), order.quantityOf(Category.PASTRY));
        return deals * CENTS_OFF_PER_DEAL;
    }
}
