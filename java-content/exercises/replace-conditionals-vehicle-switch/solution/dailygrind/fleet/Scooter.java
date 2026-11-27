package dailygrind.fleet;

/** A scooter: eight cups, quick through traffic, and cheap to run. */
public final class Scooter extends Vehicle {
    private static final int CUPS = 8;
    private static final int MINUTES_PER_KM = 2;
    private static final long CENTS_PER_KM = 6;

    @Override
    public int capacityCups() {
        return CUPS;
    }

    @Override
    public int minutesFor(int km) {
        return MINUTES_PER_KM * km;
    }

    @Override
    public long costCents(int km) {
        return CENTS_PER_KM * km;
    }
}
