package dailygrind.discounts;

import java.util.Objects;

/** Takes an order at the counter and attaches the discount for the promo code, if any. */
public final class OrderDesk {
    private final PromoCodes promoCodes;

    public OrderDesk(PromoCodes promoCodes) {
        this.promoCodes = Objects.requireNonNull(promoCodes, "promoCodes");
    }

    public Order place(long subtotalCents, String promoCode) {
        Discount discount = promoCodes.find(promoCode).orElseGet(NoDiscount::new);
        return new Order(subtotalCents, discount);
    }
}
