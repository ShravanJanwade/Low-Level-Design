package dailygrind.shop;

/** Satisfied by products that cost less than a limit, in cents. */
public record PriceBelow(long limitCents) implements Specification<Product> {
    @Override
    public boolean isSatisfiedBy(Product product) {
        return product.priceCents() < limitCents;
    }
}
