package dailygrind.orders;

/** Coffee beans on hand, counted in single-drink portions. */
public final class Pantry {
    private int portions;

    public Pantry(int portions) {
        if (portions < 0) {
            throw new IllegalArgumentException("portions must not be negative");
        }
        this.portions = portions;
    }

    public boolean hasBeans() {
        return portions > 0;
    }

    public void useBeans() {
        if (portions == 0) {
            throw new IllegalStateException("The pantry is out of beans");
        }
        portions--;
    }

    public int portions() {
        return portions;
    }
}
