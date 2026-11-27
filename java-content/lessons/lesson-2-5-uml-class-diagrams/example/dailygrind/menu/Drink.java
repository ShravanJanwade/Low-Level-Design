package dailygrind.menu;

/** A drink in one cup size. A drink is a kind of menu item. */
public final class Drink extends MenuItem {
    public static final int MAX_SIZE_ML = 470;
    private static final int SMALL_ML = 240;

    private final int sizeMl;

    public Drink(String name, long priceCents, int sizeMl) {
        super(name, priceCents);
        if (sizeMl <= 0 || sizeMl > MAX_SIZE_ML) {
            throw new IllegalArgumentException("size must be 1 to " + MAX_SIZE_ML + " ml");
        }
        this.sizeMl = sizeMl;
    }

    public static Drink small(String name, long priceCents) {
        return new Drink(name, priceCents, SMALL_ML);
    }

    @Override
    public String label() {
        return name + " (" + sizeMl + " ml)";
    }
}
