package dailygrind.rewards;

/** A free drink of the member's choice. */
public final class FreeDrink extends DrinkReward {
    private static final int COST_IN_STAMPS = 10;

    public FreeDrink(String drinkName) {
        super(drinkName);
    }

    @Override
    public int costInStamps() {
        return COST_IN_STAMPS;
    }

    @Override
    protected String kind() {
        return "Free";
    }
}
