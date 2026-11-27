package dailygrind.shop;

/** Satisfied by beans that cost less than a limit. */
public record PriceBelow(long limitCents) implements Specification<Bean> {
    private static final long CENTS_PER_DOLLAR = 100;

    @Override
    public boolean isSatisfiedBy(Bean bean) {
        return bean.priceCents() < limitCents;
    }

    @Override
    public String toString() {
        long dollars = limitCents / CENTS_PER_DOLLAR;
        return String.format("price < $%d.%02d", dollars, limitCents % CENTS_PER_DOLLAR);
    }
}
