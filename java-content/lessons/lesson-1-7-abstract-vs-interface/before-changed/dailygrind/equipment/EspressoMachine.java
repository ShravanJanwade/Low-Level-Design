package dailygrind.equipment;

/** The espresso machine, with its own copy of the counter and the brewing steps. */
public class EspressoMachine implements Machine {
    private static final int DAILY_LIMIT = 200;

    private int cupsBrewed;

    @Override
    public String name() {
        return "Espresso machine";
    }

    @Override
    public String brew(String drink) {
        if (cupsBrewed >= DAILY_LIMIT) {
            throw new IllegalStateException(name() + " has brewed " + DAILY_LIMIT + " cups today");
        }
        cupsBrewed++;
        return name() + " heats water, then forces water through the coffee for " + drink;
    }

    @Override
    public int cupsBrewed() {
        return cupsBrewed;
    }
}
