package dailygrind.machine;

import java.util.Objects;

/** Shows the boiler temperature on the espresso machine's screen. */
public final class MachineDisplay {
    private final BoilerThermometer thermometer;

    public MachineDisplay(BoilerThermometer thermometer) {
        this.thermometer = Objects.requireNonNull(thermometer, "thermometer");
    }

    public String text() {
        return "Boiler: " + thermometer.celsius() + " C";
    }
}
