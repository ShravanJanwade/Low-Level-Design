package dailygrind.catering;

import java.util.List;
import java.util.Objects;

/** A box of products for a catering order. It can hold products, but not other boxes. */
public final class Box {
    private final String name;
    private final List<Product> products;

    public Box(String name, List<Product> products) {
        this.name = Objects.requireNonNull(name, "name");
        this.products = List.copyOf(products);
    }

    public String name() {
        return name;
    }

    public List<Product> products() {
        return products;
    }
}
