package dailygrind.bar;

/** The container of coffee beans on top of the grinder, measured in grams. */
public final class BeanHopper {
    private int grams;

    public BeanHopper(int grams) {
        if (grams < 0) {
            throw new IllegalArgumentException("A hopper cannot hold less than nothing");
        }
        this.grams = grams;
    }

    public int grams() {
        return grams;
    }

    public void use(int gramsNeeded) {
        if (gramsNeeded > grams) {
            throw new IllegalStateException("Refill the beans before pulling a shot");
        }
        grams -= gramsNeeded;
    }
}
