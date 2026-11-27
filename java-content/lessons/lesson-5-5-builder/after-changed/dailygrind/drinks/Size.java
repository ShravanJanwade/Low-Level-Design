package dailygrind.drinks;

import java.util.Locale;

/** Cup sizes, each with the most espresso shots it holds. */
public enum Size {
    SMALL(2),
    MEDIUM(4),
    LARGE(4);

    private final int maxShots;

    Size(int maxShots) {
        this.maxShots = maxShots;
    }

    public int maxShots() {
        return maxShots;
    }

    public String label() {
        return name().toLowerCase(Locale.ROOT);
    }
}
