package dailygrind.machine;

import java.util.Objects;

/** The counter till. It makes each drink by driving every part of the machine itself. */
public final class Till {
    private static final int DOSE_GRAMS = 18;
    private static final int LATTE_MILK_ML = 180;

    private final Grinder grinder;
    private final Boiler boiler;
    private final Pump pump;
    private final MilkSteamer steamer;

    public Till(Grinder grinder, Boiler boiler, Pump pump, MilkSteamer steamer) {
        this.grinder = Objects.requireNonNull(grinder, "grinder");
        this.boiler = Objects.requireNonNull(boiler, "boiler");
        this.pump = Objects.requireNonNull(pump, "pump");
        this.steamer = Objects.requireNonNull(steamer, "steamer");
    }

    public String espresso() {
        return "espresso: " + grinder.grind(DOSE_GRAMS) + ", " + boiler.heat() + ", " + pump.flush()
                + ", " + pump.pullShot();
    }

    public String latte() {
        return "latte: " + grinder.grind(DOSE_GRAMS) + ", " + boiler.heat() + ", " + pump.flush()
                + ", " + pump.pullShot() + ", " + steamer.steam(LATTE_MILK_ML);
    }
}
