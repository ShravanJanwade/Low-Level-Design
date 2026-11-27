package dailygrind.rewards;

import java.util.Objects;

/** A reward involving one drink. Each kind of drink reward names itself and sets its cost. */
public class DrinkReward extends Reward {
    public String drinkName;

    public DrinkReward(String drinkName) {
        this.drinkName = Objects.requireNonNull(drinkName, "drinkName");
    }

    @Override
    public int costInStamps() {
        throw new UnsupportedOperationException("Each kind of drink reward sets its own cost");
    }

    @Override
    public String describe() {
        throw new UnsupportedOperationException("Return text such as Free latte (10 stamps)");
    }

    public String kind() {
        throw new UnsupportedOperationException("Each kind of drink reward names itself");
    }
}
