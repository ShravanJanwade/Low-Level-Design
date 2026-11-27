package ridesharing.strategy;

/** Works out the surge for a new ride from how many drivers are free and busy. Leave this file as it is. */
public interface SurgePricing {
    /**
     * The fare multiplier as a percentage: 100 is the normal fare and 150 is one and a half times it.
     * {@code freeDrivers} counts the drivers with no open trip, the one about to be matched included;
     * {@code busyDrivers} counts the drivers on an open trip.
     */
    int surgePercent(int freeDrivers, int busyDrivers);
}
