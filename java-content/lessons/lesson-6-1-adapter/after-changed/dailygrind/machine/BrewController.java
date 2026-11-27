package dailygrind.machine;

import java.util.Objects;

/** Decides whether the boiler is hot enough to pull a shot. */
public final class BrewController {
    private static final int BREW_CELSIUS = 92;

    private final BoilerThermometer thermometer;

    public BrewController(BoilerThermometer thermometer) {
        this.thermometer = Objects.requireNonNull(thermometer, "thermometer");
    }

    public boolean isReadyToBrew() {
        return thermometer.celsius() >= BREW_CELSIUS;
    }
}
