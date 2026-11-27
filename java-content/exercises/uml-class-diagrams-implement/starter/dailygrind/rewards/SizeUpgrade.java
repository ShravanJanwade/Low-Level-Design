package dailygrind.rewards;

/** A free size upgrade on one drink. */
public class SizeUpgrade extends DrinkReward {
    public SizeUpgrade(String drinkName) {
        super(drinkName);
    }

    @Override
    public int costInStamps() {
        return 4;
    }

    @Override
    public String kind() {
        return "Upsize";
    }
}
