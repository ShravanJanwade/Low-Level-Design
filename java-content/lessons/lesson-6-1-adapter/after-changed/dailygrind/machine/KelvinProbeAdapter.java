package dailygrind.machine;

import java.util.Objects;

/** Lets the second supplier's KelvinProbe stand in wherever a BoilerThermometer is expected. */
public final class KelvinProbeAdapter implements BoilerThermometer {
    private static final double ZERO_CELSIUS_IN_KELVIN = 273.15;

    private final KelvinProbe probe;

    public KelvinProbeAdapter(KelvinProbe probe) {
        this.probe = Objects.requireNonNull(probe, "probe");
    }

    @Override
    public int celsius() {
        double kelvin = probe.kelvin();
        if (Double.isNaN(kelvin)) {
            throw new IllegalStateException("the boiler probe is disconnected");
        }
        return (int) Math.round(kelvin - ZERO_CELSIUS_IN_KELVIN);
    }
}
