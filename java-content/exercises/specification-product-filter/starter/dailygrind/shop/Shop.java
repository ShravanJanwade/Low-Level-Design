package dailygrind.shop;

import java.util.List;
import java.util.Objects;

/** The shop's catalog. It finds products by any rule, however that rule was combined. */
public final class Shop {
    private final List<Product> products;

    public Shop(List<Product> products) {
        this.products = List.copyOf(products);
    }

    public List<String> namesMatching(Specification<Product> rule) {
        Objects.requireNonNull(rule, "rule");
        return products.stream().filter(rule::isSatisfiedBy).map(Product::name).toList();
    }
}
