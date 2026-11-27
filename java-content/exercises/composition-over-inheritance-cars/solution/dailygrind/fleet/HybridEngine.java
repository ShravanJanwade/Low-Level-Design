package dailygrind.fleet;

/** A petrol engine with a battery: 900 km. One new class, and every tuning works with it. */
public final class HybridEngine implements Engine {
    private static final int RANGE_KM = 900;

    @Override
    public int rangeKm() {
        return RANGE_KM;
    }

    @Override
    public String label() {
        return "hybrid";
    }
}
