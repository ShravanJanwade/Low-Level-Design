package dailygrind.fleet;

/** A van: 20 cups for each rack fitted, slow to park, and the dearest to run. */
public final class Van extends Vehicle {
    private static final int CUPS_PER_RACK = 20;
    private static final int MINUTES_PER_KM = 3;
    private static final int PARKING_MINUTES = 5;
    private static final long CENTS_PER_KM = 25;

    private final int racks;

    public Van(int racks) {
        if (racks < 0) {
            throw new IllegalArgumentException("racks must not be negative: " + racks);
        }
        this.racks = racks;
    }

    @Override
    public int capacityCups() {
        return CUPS_PER_RACK * racks;
    }

    @Override
    public int minutesFor(int km) {
        return MINUTES_PER_KM * km + PARKING_MINUTES;
    }

    @Override
    public long costCents(int km) {
        return CENTS_PER_KM * km;
    }
}
