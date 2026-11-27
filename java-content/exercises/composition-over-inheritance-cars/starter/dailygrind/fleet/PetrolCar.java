package dailygrind.fleet;

/** A petrol car with standard tuning. */
public class PetrolCar extends Car {
    private static final int RANGE_KM = 700;
    private static final int TOP_SPEED_KMH = 180;

    @Override
    public int rangeKm() {
        return RANGE_KM;
    }

    @Override
    public int topSpeedKmh() {
        return TOP_SPEED_KMH;
    }

    @Override
    public String describe() {
        return "standard petrol car";
    }
}
