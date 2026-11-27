package dailygrind.machine;

import java.util.Objects;

/** Shows the boiler temperature on the espresso machine's screen. */
public final class MachineDisplay {
    private final FahrenheitProbe probe;

    public MachineDisplay(FahrenheitProbe probe) {
        this.probe = Objects.requireNonNull(probe, "probe");
    }

    public String text() {
        int celsius = (int) Math.round((probe.readTenthsF() - 320) / 18.0);
        return "Boiler: " + celsius + " C";
    }
}
