package dailygrind.equipment;

/** The espresso machine: a Machine that also promises to be Cleanable. */
public final class EspressoMachine extends Machine implements Cleanable {
    public EspressoMachine() {
        super("Espresso machine");
    }

    @Override
    protected String extract(String drink) {
        return "forces water through the coffee for " + drink;
    }

    @Override
    public String cleaningSteps() {
        return "backflush the group head, purge the steam wand";
    }
}
