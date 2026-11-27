package dailygrind.machine;

/** The supplier's boiler probe driver, made for a Fahrenheit market. We cannot change it. */
public final class FahrenheitProbe {
    /** What readTenthsF() returns when the probe is unplugged. */
    public static final int DISCONNECTED = -1;

    private final int tenths;

    /** A probe that reads a fixed value, standing in for the real sensor. */
    public FahrenheitProbe(int tenthsOfFahrenheit) {
        this.tenths = tenthsOfFahrenheit;
    }

    /** The boiler temperature in tenths of a degree Fahrenheit, or DISCONNECTED. */
    public int readTenthsF() {
        return tenths;
    }
}
