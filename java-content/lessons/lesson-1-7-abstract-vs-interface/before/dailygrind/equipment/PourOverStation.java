package dailygrind.equipment;

/** The pour-over station, with its own copy of the counter and the brewing steps. */
public class PourOverStation implements Machine {
    private int cupsBrewed;

    @Override
    public String name() {
        return "Pour-over station";
    }

    @Override
    public String brew(String drink) {
        cupsBrewed++;
        return name() + " heats water, then pours it slowly over the grounds for " + drink;
    }

    @Override
    public int cupsBrewed() {
        return cupsBrewed;
    }
}
