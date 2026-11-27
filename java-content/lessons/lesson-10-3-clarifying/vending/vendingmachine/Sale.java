package vendingmachine;

import java.util.List;
import java.util.Objects;

/** What comes out of the machine: the product and the change, as coins. */
public record Sale(Product product, List<Coin> change) {
    public Sale {
        Objects.requireNonNull(product, "product");
        change = List.copyOf(change);
    }
}
