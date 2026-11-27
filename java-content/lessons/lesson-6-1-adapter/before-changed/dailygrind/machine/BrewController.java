package dailygrind.machine;

import java.util.Objects;

/** Decides whether the boiler is hot enough to pull a shot. */
public final class BrewController {
    private static final int BREW_CELSIUS = 92;

    private final FahrenheitProbe fahrenheitProbe;
    private final KelvinProbe kelvinProbe;

    public BrewController(FahrenheitProbe probe) {
        this.fahrenheitProbe = Objects.requireNonNull(probe, "probe");
        this.kelvinProbe = null;
    }

    public BrewController(KelvinProbe probe) {
        this.fahrenheitProbe = null;
        this.kelvinProbe = Objects.requireNonNull(probe, "probe");
    }

    public boolean isReadyToBrew() {
        return celsius() >= BREW_CELSIUS;
    }

    private int celsius() {
        if (kelvinProbe != null) {
            double kelvin = kelvinProbe.kelvin();
            if (Double.isNaN(kelvin)) {
                throw new IllegalStateException("the boiler probe is disconnected");
            }
            return (int) Math.round(kelvin - 273.15);
        }
        int tenths = fahrenheitProbe.readTenthsF();
        if (tenths == FahrenheitProbe.DISCONNECTED) {
            throw new IllegalStateException("the boiler probe is disconnected");
        }
        return (int) Math.round((tenths - 320) / 18.0);
    }
}
