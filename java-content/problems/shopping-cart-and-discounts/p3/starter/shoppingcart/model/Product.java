package shoppingcart.model;

import java.util.Objects;

/**
 * Something the shop sells. The SKU (stock-keeping unit) is the code that tells products apart, and the
 * price is in whole cents. Leave this file as it is.
 */
public record Product(String sku, String name, Category category, long priceCents) {

    public Product {
        Objects.requireNonNull(sku, "sku");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(category, "category");
        if (sku.isBlank()) {
            throw new IllegalArgumentException("A product needs a SKU");
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }
}
