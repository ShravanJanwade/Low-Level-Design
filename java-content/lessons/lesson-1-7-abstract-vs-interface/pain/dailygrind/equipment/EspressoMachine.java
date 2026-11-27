package dailygrind.equipment;

/** The espresso machine. It already extends Machine, so it cannot extend Cleanable as well. */
public class EspressoMachine extends Machine {
    public EspressoMachine() {
        super("Espresso machine");
    }

    @Override
    protected String extract(String drink) {
        return "forces water through the coffee for " + drink;
    }
}
