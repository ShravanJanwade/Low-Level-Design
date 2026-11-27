package dailygrind.shop;

/** Satisfied by decaffeinated beans. */
public record Decaf() implements Specification<Bean> {
    @Override
    public boolean isSatisfiedBy(Bean bean) {
        return bean.decaf();
    }

    @Override
    public String toString() {
        return "decaf";
    }
}
