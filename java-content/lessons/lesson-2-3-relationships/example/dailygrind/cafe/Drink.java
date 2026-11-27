package dailygrind.cafe;

/** A drink in one cup size. A drink is a kind of menu item. */
public final class Drink extends MenuItem {
    private final int sizeMl;

    public Drink(String name, long priceCents, int sizeMl) {
        super(name, priceCents);
        this.sizeMl = sizeMl;
    }

    @Override
    public String label() {
        return name() + " (" + sizeMl + " ml)";
    }
}
