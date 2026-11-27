package dailygrind.machine;

import java.util.Objects;

/** Decides whether the boiler is hot enough to pull a shot. */
public final class BrewController {
    private static final int BREW_CELSIUS = 92;

    private final FahrenheitProbe probe;

    public BrewController(FahrenheitProbe probe) {
        this.probe = Objects.requireNonNull(probe, "probe");
    }

    public boolean isReadyToBrew() {
        int tenths = probe.readTenthsF();
        if (tenths == FahrenheitProbe.DISCONNECTED) {
            throw new IllegalStateException("the boiler probe is disconnected");
        }
        int celsius = (int) Math.round((tenths - 320) / 18.0);
        return celsius >= BREW_CELSIUS;
    }
}
