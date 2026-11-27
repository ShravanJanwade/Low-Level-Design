package dailygrind.orders;

import java.util.Objects;
import java.util.Optional;

/** Takes orders from the app. */
public class OrderDesk {
    private static final int MAX_DRINKS_PER_ORDER = 12;

    private final Shop shop;

    public OrderDesk(Shop shop) {
        this.shop = Objects.requireNonNull(shop, "shop");
    }

    public String place(Order order) {
        String result;
        if (shop.isOpen()) {
            if (!order.drinks().isEmpty()) {
                if (order.drinks().size() <= MAX_DRINKS_PER_ORDER) {
                    if (order.paidCents() >= order.totalCents()) {
                        Optional<String> soldOut = order.drinks().stream().filter(shop::isSoldOut).findFirst();
                        if (soldOut.isEmpty()) {
                            int ticket = shop.queue(order);
                            result = "Accepted: ticket " + ticket + " for " + order.customer();
                        } else {
                            result = "Rejected: " + soldOut.get() + " is sold out";
                        }
                    } else {
                        result = "Rejected: the order is not paid in full";
                    }
                } else {
                    result = "Rejected: at most " + MAX_DRINKS_PER_ORDER + " drinks per order";
                }
            } else {
                result = "Rejected: the order has no drinks";
            }
        } else {
            result = "Rejected: the shop is closed";
        }
        return result;
    }
}
