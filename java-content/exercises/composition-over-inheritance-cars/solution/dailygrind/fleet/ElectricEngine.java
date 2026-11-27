package dailygrind.fleet;

/** A battery and an electric motor: 400 km on a full charge. */
public final class ElectricEngine implements Engine {
    private static final int RANGE_KM = 400;

    @Override
    public int rangeKm() {
        return RANGE_KM;
    }

    @Override
    public String label() {
        return "electric";
    }
}
