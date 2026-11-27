package dailygrind.orders;

import java.util.Objects;
import java.util.Optional;

/** The app's checkout screen: its checks are a copy of OrderDesk.place, which cannot be asked. */
public class CheckoutScreen {
    private static final int MAX_DRINKS_PER_ORDER = 12;

    private final Shop shop;

    public CheckoutScreen(Shop shop) {
        this.shop = Objects.requireNonNull(shop, "shop");
    }

    public String orderButton(Order order) {
        String label;
        if (shop.isOpen()) {
            if (!order.drinks().isEmpty()) {
                if (order.drinks().size() <= MAX_DRINKS_PER_ORDER) {
                    if (order.paidCents() >= order.totalCents()) {
                        Optional<String> soldOut = order.drinks().stream().filter(shop::isSoldOut).findFirst();
                        if (soldOut.isEmpty()) {
                            label = "Place order";
                        } else {
                            label = "Can't order: " + soldOut.get() + " is sold out";
                        }
                    } else {
                        label = "Can't order: the order is not paid in full";
                    }
                } else {
                    label = "Can't order: at most " + MAX_DRINKS_PER_ORDER + " drinks per order";
                }
            } else {
                label = "Can't order: the order has no drinks";
            }
        } else {
            label = "Can't order: the shop is closed";
        }
        return label;
    }
}
