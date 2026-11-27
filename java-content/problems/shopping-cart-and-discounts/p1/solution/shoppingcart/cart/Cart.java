package shoppingcart.cart;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

/** What a customer is about to buy: one line per product, in the order they were first added. */
public final class Cart {
    private final Map<String, LineItem> itemBySku = new LinkedHashMap<>();

    /** Adds this many of the product. The same product again adds to its line. */
    public void add(Product product, int quantity) {
        Objects.requireNonNull(product, "product");
        if (quantity < 1) {
            throw new IllegalArgumentException("A quantity must be at least 1, got " + quantity);
        }
        LineItem existing = itemBySku.get(product.sku());
        if (existing == null) {
            itemBySku.put(product.sku(), new LineItem(product, quantity));
            return;
        }
        if (!existing.product().equals(product)) {
            throw new IllegalArgumentException("Another product already uses SKU " + product.sku());
        }
        itemBySku.put(product.sku(), new LineItem(product, Math.addExact(existing.quantity(), quantity)));
    }

    /** Sets the quantity of a product already in the cart. Zero removes its line. */
    public void changeQuantity(String sku, int quantity) {
        LineItem existing = item(sku);
        if (quantity < 0) {
            throw new IllegalArgumentException("A quantity cannot be negative, got " + quantity);
        }
        if (quantity == 0) {
            itemBySku.remove(sku);
        } else {
            itemBySku.put(sku, new LineItem(existing.product(), quantity));
        }
    }

    /** Takes a product's line out of the cart. */
    public void remove(String sku) {
        item(sku);
        itemBySku.remove(sku);
    }

    /** The lines, in the order their products were first added. Callers cannot change them. */
    public List<LineItem> items() {
        return List.copyOf(itemBySku.values());
    }

    /** How many units in all, such as 3 for two croissants and a loaf. */
    public int itemCount() {
        return itemBySku.values().stream().mapToInt(LineItem::quantity).sum();
    }

    /** Every line's total added up, in cents. */
    public long subtotalCents() {
        long subtotal = 0;
        for (LineItem item : itemBySku.values()) {
            subtotal = Math.addExact(subtotal, item.totalCents());
        }
        return subtotal;
    }

    private LineItem item(String sku) {
        LineItem item = itemBySku.get(Objects.requireNonNull(sku, "sku"));
        if (item == null) {
            throw new IllegalArgumentException("There is no " + sku + " in the cart");
        }
        return item;
    }
}
