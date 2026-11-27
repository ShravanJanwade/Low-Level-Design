package dailygrind.machine;

import java.util.Objects;

/** The mobile ordering app. It drives every part of the machine too, in its own copy of the steps. */
public final class MobileApp {
    private static final int DOSE_GRAMS = 18;
    private static final int LATTE_MILK_ML = 180;

    private final Grinder grinder;
    private final Boiler boiler;
    private final Pump pump;
    private final MilkSteamer steamer;

    public MobileApp(Grinder grinder, Boiler boiler, Pump pump, MilkSteamer steamer) {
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
