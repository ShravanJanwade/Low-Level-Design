package dailygrind.rewards;

/** A free size upgrade on one drink. */
public final class SizeUpgrade extends DrinkReward {
    private static final int COST_IN_STAMPS = 4;

    public SizeUpgrade(String drinkName) {
        super(drinkName);
    }

    @Override
    public int costInStamps() {
        return COST_IN_STAMPS;
    }

    @Override
    protected String kind() {
        return "Upsize";
    }
}
