package dailygrind.fleet;

/** How a car is tuned. The sports rules live here once, for every engine. */
public enum Tuning {
    STANDARD("standard", 180, 100),
    SPORTS("sports", 250, 80);

    private static final int WHOLE = 100;
    private final String label;
    private final int topSpeedKmh;
    private final int rangePercent;

    Tuning(String label, int topSpeedKmh, int rangePercent) {
        this.label = label;
        this.topSpeedKmh = topSpeedKmh;
        this.rangePercent = rangePercent;
    }

    public int topSpeedKmh() {
        return topSpeedKmh;
    }

    public int adjustRange(int rangeKm) {
        return rangeKm * rangePercent / WHOLE;
    }

    public String label() {
        return label;
    }
}
