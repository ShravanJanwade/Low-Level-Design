package dailygrind.machine;

import java.util.Objects;

/** The machine's front panel, after a few busy weeks of additions. */
public final class CoffeeMachine {
    private static final int DOSE_GRAMS = 18;

    private final Grinder grinder;
    private final Boiler boiler;
    private final Pump pump;
    private final MilkSteamer steamer;

    public CoffeeMachine(Grinder grinder, Boiler boiler, Pump pump, MilkSteamer steamer) {
        this.grinder = Objects.requireNonNull(grinder, "grinder");
        this.boiler = Objects.requireNonNull(boiler, "boiler");
        this.pump = Objects.requireNonNull(pump, "pump");
        this.steamer = Objects.requireNonNull(steamer, "steamer");
    }

    public String espresso() {
        return "espresso: " + pullShot();
    }

    public String latte(int doseGrams, int milkMilliliters) {
        return "latte: " + grinder.grind(doseGrams) + ", " + boiler.heat() + ", " + pump.pullShot()
                + ", " + steamer.steam(milkMilliliters);
    }

    public Boiler boiler() {
        return boiler;
    }

    public long priceCents(String drink) {
        return drink.equals("latte") ? 450 : 300;
    }

    private String pullShot() {
        return grinder.grind(DOSE_GRAMS) + ", " + boiler.heat() + ", " + pump.pullShot();
    }
}
