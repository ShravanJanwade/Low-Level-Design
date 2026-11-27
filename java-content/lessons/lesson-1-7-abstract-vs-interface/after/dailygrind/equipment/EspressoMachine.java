package dailygrind.equipment;

/** The espresso machine: only the step that differs. */
public class EspressoMachine extends Machine {
    public EspressoMachine() {
        super("Espresso machine");
    }

    @Override
    protected String extract(String drink) {
        return "forces water through the coffee for " + drink;
    }
}
