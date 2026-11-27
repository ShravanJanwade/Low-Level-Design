package dailygrind.numbers;

import java.util.Objects;

/** Takes orders at the self-order screen of one shop. */
public final class Kiosk {
    private final String shop;

    public Kiosk(String shop) {
        this.shop = Objects.requireNonNull(shop, "shop");
    }

    public String takeOrder(String drink) {
        return "Kiosk: order #" + OrderNumbers.forShop(shop).next() + ", " + drink;
    }
}
