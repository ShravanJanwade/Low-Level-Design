package shoppingcart.spec;

import shoppingcart.model.Category;
import shoppingcart.model.Product;

/** Part 2: a rule about products, such as "bakery, but not sourdough", that discounts use to pick their items. */
@FunctionalInterface
public interface ProductSpec {

    boolean isSatisfiedBy(Product product);

    /** Satisfied when both this rule and the other one are. */
    default ProductSpec and(ProductSpec other) {
        throw new UnsupportedOperationException("Part 2: return a rule that needs both");
    }

    /** Satisfied when this rule or the other one is. */
    default ProductSpec or(ProductSpec other) {
        throw new UnsupportedOperationException("Part 2: return a rule that needs either");
    }

    /** Satisfied when this rule is not. */
    default ProductSpec not() {
        throw new UnsupportedOperationException("Part 2: return the opposite rule");
    }

    /** Every product. */
    static ProductSpec any() {
        throw new UnsupportedOperationException("Part 2: a rule every product satisfies");
    }

    /** Products on one shelf. */
    static ProductSpec inCategory(Category category) {
        throw new UnsupportedOperationException("Part 2: a rule for one category");
    }

    /** One product, by its SKU. */
    static ProductSpec sku(String sku) {
        throw new UnsupportedOperationException("Part 2: a rule for one SKU");
    }
}
