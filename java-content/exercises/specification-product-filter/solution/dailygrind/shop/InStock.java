package dailygrind.shop;

/** Satisfied by products the shop can ship today. A finished rule to model yours on. */
public record InStock() implements Specification<Product> {
    @Override
    public boolean isSatisfiedBy(Product product) {
        return product.inStock();
    }
}
