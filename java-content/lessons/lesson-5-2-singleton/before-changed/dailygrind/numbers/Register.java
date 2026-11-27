package dailygrind.numbers;

import java.util.Objects;

/** Takes orders at the counter of one shop. */
public final class Register {
    private final String shop;

    public Register(String shop) {
        this.shop = Objects.requireNonNull(shop, "shop");
    }

    public String takeOrder(String drink) {
        return "Register: order #" + OrderNumbers.forShop(shop).next() + ", " + drink;
    }
}
