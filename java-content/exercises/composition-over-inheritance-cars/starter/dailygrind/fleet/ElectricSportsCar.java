package dailygrind.fleet;

/** An electric car with sports tuning: faster, but it keeps only 80% of the range. */
public class ElectricSportsCar extends ElectricCar {
    private static final int SPORTS_TOP_SPEED_KMH = 250;
    private static final int SPORTS_RANGE_PERCENT = 80;

    @Override
    public int rangeKm() {
        return super.rangeKm() * SPORTS_RANGE_PERCENT / 100;
    }

    @Override
    public int topSpeedKmh() {
        return SPORTS_TOP_SPEED_KMH;
    }

    @Override
    public String describe() {
        return "sports electric car";
    }
}
