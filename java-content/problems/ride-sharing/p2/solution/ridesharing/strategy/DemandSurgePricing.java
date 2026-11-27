package ridesharing.strategy;

/** Raises fares as drivers run short: 150 percent once busy drivers match the free ones, 200 at three to one. */
public final class DemandSurgePricing implements SurgePricing {
    private static final int NORMAL = 100;
    private static final int HIGH = 150;
    private static final int PEAK = 200;
    private static final int PEAK_RATIO = 3;

    @Override
    public int surgePercent(int freeDrivers, int busyDrivers) {
        if (freeDrivers < 0 || busyDrivers < 0) {
            throw new IllegalArgumentException(
                    "Driver counts cannot be negative: " + freeDrivers + " free, " + busyDrivers + " busy");
        }
        if (busyDrivers >= PEAK_RATIO * freeDrivers) {
            return PEAK;
        }
        return busyDrivers >= freeDrivers ? HIGH : NORMAL;
    }
}
