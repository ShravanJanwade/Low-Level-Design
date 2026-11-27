package shoppingcart.spec;

import java.util.Objects;
import shoppingcart.model.Category;
import shoppingcart.model.Product;

/** A rule about products, such as "bakery, but not sourdough", that discounts use to pick their items. */
@FunctionalInterface
public interface ProductSpec {

    boolean isSatisfiedBy(Product product);

    /** Satisfied when both this rule and the other one are. */
    default ProductSpec and(ProductSpec other) {
        Objects.requireNonNull(other, "other");
        return product -> isSatisfiedBy(product) && other.isSatisfiedBy(product);
    }

    /** Satisfied when this rule or the other one is. */
    default ProductSpec or(ProductSpec other) {
        Objects.requireNonNull(other, "other");
        return product -> isSatisfiedBy(product) || other.isSatisfiedBy(product);
    }

    /** Satisfied when this rule is not. */
    default ProductSpec not() {
        return product -> !isSatisfiedBy(product);
    }

    /** Every product. */
    static ProductSpec any() {
        return product -> true;
    }

    /** Products on one shelf. */
    static ProductSpec inCategory(Category category) {
        Objects.requireNonNull(category, "category");
        return product -> product.category() == category;
    }

    /** One product, by its SKU. */
    static ProductSpec sku(String sku) {
        Objects.requireNonNull(sku, "sku");
        return product -> product.sku().equals(sku);
    }
}
