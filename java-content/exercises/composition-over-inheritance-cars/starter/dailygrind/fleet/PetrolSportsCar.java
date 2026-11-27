package dailygrind.fleet;

/** A petrol car with sports tuning. The sports rules are copied from ElectricSportsCar. */
public class PetrolSportsCar extends PetrolCar {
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
        return "sports petrol car";
    }
}
