package dailygrind.catering;

import java.util.List;
import java.util.Objects;

/** A box for a catering order. It holds products and, since the conference packs, other boxes too. */
public final class Box {
    private final String name;
    private final List<Product> products;
    private final List<Box> boxes;

    public Box(String name, List<Product> products, List<Box> boxes) {
        this.name = Objects.requireNonNull(name, "name");
        this.products = List.copyOf(products);
        this.boxes = List.copyOf(boxes);
    }

    public String name() {
        return name;
    }

    public long totalCents() {
        long total = 0;
        for (Product product : products) {
            total += product.priceCents();
        }
        for (Box box : boxes) {
            total += box.totalCents();
        }
        return total;
    }

    public int itemCount() {
        int count = products.size();
        for (Box box : boxes) {
            count += box.itemCount();
        }
        return count;
    }
}
