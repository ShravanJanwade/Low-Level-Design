package dailygrind.machine;

import java.util.Objects;

/** Lets the supplier's FahrenheitProbe stand in wherever a BoilerThermometer is expected. */
public final class FahrenheitProbeAdapter implements BoilerThermometer {
    private static final int FREEZING_TENTHS = 320;
    private static final double TENTHS_PER_CELSIUS = 18.0;

    private final FahrenheitProbe probe;

    public FahrenheitProbeAdapter(FahrenheitProbe probe) {
        this.probe = Objects.requireNonNull(probe, "probe");
    }

    @Override
    public int celsius() {
        int tenths = probe.readTenthsF();
        if (tenths == FahrenheitProbe.DISCONNECTED) {
            throw new IllegalStateException("the boiler probe is disconnected");
        }
        double degrees = (tenths - FREEZING_TENTHS) / TENTHS_PER_CELSIUS;
        return (int) Math.round(degrees);
    }
}
