package vendingmachine.model;

import java.util.List;
import java.util.Objects;

/** What the customer takes from the tray: the product bought, if any, and the coins given back. */
public record Pickup(List<Product> items, List<Coin> coins) {
    public Pickup {
        items = List.copyOf(Objects.requireNonNull(items, "items"));
        coins = List.copyOf(Objects.requireNonNull(coins, "coins"));
    }
}
