package dailygrind.espresso;

/** The boiler's thermometer. This stand-in cycles between 92 and 94 degrees Celsius. */
public final class BoilerSensor implements Sensor {
    private static final int LOWEST = 92;
    private static final int STEPS = 3;

    private int tick; // only the monitor's thread touches this

    @Override
    public int celsius() {
        tick = (tick + 1) % STEPS;
        return LOWEST + tick;
    }
}
