package dailygrind.orders;

import java.util.Objects;

/** Takes orders at the till, and for now also tells the kitchen and the loyalty scheme itself. */
public final class OrderService {
    private final KitchenQueue kitchen;
    private final LoyaltyStamps loyalty;
    private int nextNumber = 1;

    public OrderService(KitchenQueue kitchen, LoyaltyStamps loyalty) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.loyalty = Objects.requireNonNull(loyalty, "loyalty");
    }

    /** Takes an order and returns its number, such as A1. */
    public String placeOrder(String customer, String drink) {
        requireText(customer, "customer");
        requireText(drink, "drink");
        String number = "A" + nextNumber++;
        kitchen.add(number, drink);
        loyalty.addStamp(customer);
        return number;
    }

    private static void requireText(String value, String name) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(name + " must not be blank");
        }
    }
}
