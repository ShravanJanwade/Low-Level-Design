package dailygrind.machine;

/** The machine's steam wand: steams milk for milk drinks. */
public final class MilkSteamer {
    public String steam(int milliliters) {
        if (milliliters <= 0) {
            throw new IllegalArgumentException("milliliters must be positive");
        }
        return milliliters + " ml milk steamed";
    }
}
