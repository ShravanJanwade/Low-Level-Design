package dailygrind.equipment;

/** The pour-over station, with its own copy of the counter and the brewing steps. */
public class PourOverStation implements Machine {
    private static final int DAILY_LIMIT = 200;

    private int cupsBrewed;

    @Override
    public String name() {
        return "Pour-over station";
    }

    @Override
    public String brew(String drink) {
        if (cupsBrewed >= DAILY_LIMIT) {
            throw new IllegalStateException(name() + " has brewed " + DAILY_LIMIT + " cups today");
        }
        cupsBrewed++;
        return name() + " heats water, then pours it slowly over the grounds for " + drink;
    }

    @Override
    public int cupsBrewed() {
        return cupsBrewed;
    }
}
