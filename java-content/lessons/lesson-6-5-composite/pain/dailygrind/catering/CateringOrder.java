package dailygrind.catering;

import java.util.List;

/** A catering order: some products on their own and some in boxes, kept in two lists. */
public final class CateringOrder {
    private final List<Product> products;
    private final List<Box> boxes;

    public CateringOrder(List<Product> products, List<Box> boxes) {
        this.products = List.copyOf(products);
        this.boxes = List.copyOf(boxes);
    }

    public long totalCents() {
        long total = 0;
        for (Product product : products) {
            total += product.priceCents();
        }
        for (Box box : boxes) {
            for (Product product : box.products()) {
                total += product.priceCents();
            }
        }
        return total;
    }

    public int itemCount() {
        int count = products.size();
        for (Box box : boxes) {
            count += box.products().size();
        }
        return count;
    }
}
