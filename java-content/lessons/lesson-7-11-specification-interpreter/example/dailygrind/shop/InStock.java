package dailygrind.shop;

/** Satisfied by beans the shop can ship today. */
public record InStock() implements Specification<Bean> {
    @Override
    public boolean isSatisfiedBy(Bean bean) {
        return bean.inStock();
    }

    @Override
    public String toString() {
        return "in stock";
    }
}
