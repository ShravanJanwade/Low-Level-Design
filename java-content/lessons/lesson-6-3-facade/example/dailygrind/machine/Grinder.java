package dailygrind.machine;

/** The machine's grinder: grinds beans for one shot and reports the dose. */
public final class Grinder {
    public String grind(int grams) {
        if (grams <= 0) {
            throw new IllegalArgumentException("grams must be positive");
        }
        return grams + " g ground";
    }
}
