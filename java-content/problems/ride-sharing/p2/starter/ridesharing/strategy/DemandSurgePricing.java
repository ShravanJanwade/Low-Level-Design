package ridesharing.strategy;

/** Raises fares as drivers run short: 150 percent once busy drivers match the free ones, 200 at three to one. */
public final class DemandSurgePricing implements SurgePricing {
    @Override
    public int surgePercent(int freeDrivers, int busyDrivers) {
        throw new UnsupportedOperationException("Part 2: work out the surge from the free and busy drivers");
    }
}
