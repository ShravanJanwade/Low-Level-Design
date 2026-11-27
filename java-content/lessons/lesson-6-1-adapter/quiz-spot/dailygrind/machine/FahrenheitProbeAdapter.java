package dailygrind.machine;

/** An adapter that lets too much of the supplier's probe leak through. */
public final class FahrenheitProbeAdapter implements BoilerThermometer {
    private static final int FREEZING_TENTHS = 320;
    private static final double TENTHS_PER_CELSIUS = 18.0;

    private final FahrenheitProbe probe;

    public FahrenheitProbeAdapter(FahrenheitProbe probe) {
        this.probe = probe;
    }

    public FahrenheitProbe probe() {
        return probe;
    }

    @Override
    public int celsius() {
        int tenths = probe.readTenthsF();
        double degrees = (tenths - FREEZING_TENTHS) / TENTHS_PER_CELSIUS;
        return (int) Math.round(degrees);
    }

    public int readTenthsF() {
        return probe.readTenthsF();
    }
}
