package dailygrind.rewards;

/** A free drink of the member's choice. */
public class FreeDrink extends DrinkReward {
    public FreeDrink(String drinkName) {
        super(drinkName);
    }

    @Override
    public int costInStamps() {
        return 10;
    }

    @Override
    public String kind() {
        return "Free";
    }
}
