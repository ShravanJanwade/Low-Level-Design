package dailygrind.fleet;

/** A cargo bike: four cups, four minutes per kilometer, and no fuel to pay for. */
public final class Bike extends Vehicle {
    private static final int CUPS = 4;
    private static final int MINUTES_PER_KM = 4;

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
        return 0;
    }
}
