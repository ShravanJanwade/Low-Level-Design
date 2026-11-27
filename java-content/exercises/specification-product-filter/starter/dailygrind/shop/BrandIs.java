package dailygrind.shop;

import java.util.Objects;

/** Satisfied by products of one brand, whatever the capitals. */
public record BrandIs(String brand) implements Specification<Product> {
    public BrandIs {
        Objects.requireNonNull(brand, "brand");
    }

    @Override
    public boolean isSatisfiedBy(Product product) {
        throw new UnsupportedOperationException("Return true when the product's brand matches, ignoring case");
    }
}
