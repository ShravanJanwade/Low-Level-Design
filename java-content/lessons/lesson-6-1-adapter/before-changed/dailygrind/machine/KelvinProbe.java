package dailygrind.machine;

/** A second supplier's boiler probe, which reports kelvin. We cannot change it either. */
public final class KelvinProbe {
    private final double kelvin;

    /** A probe that reads a fixed value, standing in for the real sensor. */
    public KelvinProbe(double kelvin) {
        this.kelvin = kelvin;
    }

    /** The boiler temperature in kelvin, or NaN when the probe is unplugged. */
    public double kelvin() {
        return kelvin;
    }
}
