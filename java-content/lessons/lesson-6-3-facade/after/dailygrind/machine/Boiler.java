package dailygrind.machine;

/** The machine's boiler: heats water to brewing temperature before any shot. */
public final class Boiler {
    private static final int BREWING_CELSIUS = 93;

    private boolean hot;

    public String heat() {
        hot = true;
        return "water at " + BREWING_CELSIUS + " C";
    }

    public boolean isHot() {
        return hot;
    }
}
