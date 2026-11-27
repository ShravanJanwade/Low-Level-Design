package dailygrind.machine;

import java.util.Objects;

/** Shows the boiler temperature on the espresso machine's screen. */
public final class MachineDisplay {
    private final FahrenheitProbe fahrenheitProbe;
    private final KelvinProbe kelvinProbe;

    public MachineDisplay(FahrenheitProbe probe) {
        this.fahrenheitProbe = Objects.requireNonNull(probe, "probe");
        this.kelvinProbe = null;
    }

    public MachineDisplay(KelvinProbe probe) {
        this.fahrenheitProbe = null;
        this.kelvinProbe = Objects.requireNonNull(probe, "probe");
    }

    public String text() {
        int celsius =
                kelvinProbe != null
                        ? (int) Math.round(kelvinProbe.kelvin() - 273.15)
                        : (int) Math.round((fahrenheitProbe.readTenthsF() - 320) / 18.0);
        return "Boiler: " + celsius + " C";
    }
}
