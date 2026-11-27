package dailygrind.orders;

import java.util.Objects;
import java.util.Optional;

/** Takes orders from the app: checks each one against the shop's rules, then queues it. */
public class OrderDesk {
    private static final int MAX_DRINKS_PER_ORDER = 12;

    private final Shop shop;

    public OrderDesk(Shop shop) {
        this.shop = Objects.requireNonNull(shop, "shop");
    }

    public String place(Order order) {
        Optional<String> problem = problemWith(order);
        if (problem.isPresent()) {
            return "Rejected: " + problem.get();
        }
        int ticket = shop.queue(order);
        return "Accepted: ticket " + ticket + " for " + order.customer();
    }

    /** Says what stops the order from being placed, or nothing when it can be. */
    public Optional<String> problemWith(Order order) {
        if (!shop.isOpen()) {
            return Optional.of("the shop is closed");
        }
        if (order.drinks().isEmpty()) {
            return Optional.of("the order has no drinks");
        }
        if (order.drinks().size() > MAX_DRINKS_PER_ORDER) {
            return Optional.of("at most " + MAX_DRINKS_PER_ORDER + " drinks per order");
        }
        if (!order.isPaidInFull()) {
            return Optional.of("the order is not paid in full");
        }
        return firstSoldOut(order).map(drink -> drink + " is sold out");
    }

    private Optional<String> firstSoldOut(Order order) {
        return order.drinks().stream().filter(shop::isSoldOut).findFirst();
    }
}
