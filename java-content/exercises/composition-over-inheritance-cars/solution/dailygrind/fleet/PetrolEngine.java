package dailygrind.fleet;

/** A petrol engine: 700 km on a full tank. */
public final class PetrolEngine implements Engine {
    private static final int RANGE_KM = 700;

    @Override
    public int rangeKm() {
        return RANGE_KM;
    }

    @Override
    public String label() {
        return "petrol";
    }
}
