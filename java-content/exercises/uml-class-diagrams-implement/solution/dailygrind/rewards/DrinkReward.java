package dailygrind.rewards;

import java.util.Objects;

/** A reward involving one drink. Each kind of drink reward names itself and sets its cost. */
public abstract class DrinkReward implements Reward {
    protected final String drinkName;

    protected DrinkReward(String drinkName) {
        this.drinkName = Objects.requireNonNull(drinkName, "drinkName");
    }

    @Override
    public String describe() {
        return kind() + " " + drinkName + " (" + costInStamps() + " stamps)";
    }

    protected abstract String kind();
}
