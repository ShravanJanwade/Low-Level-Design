package dailygrind.rewards;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** The rewards a member can choose from. T is the kind of reward the catalog holds. */
public final class RewardCatalog<T extends Reward> {
    public static final int MAX_REWARDS = 20;

    private final List<T> rewards = new ArrayList<>();

    public static RewardCatalog<DrinkReward> withHouseRewards() {
        RewardCatalog<DrinkReward> catalog = new RewardCatalog<>();
        catalog.add(new FreeDrink("latte"));
        catalog.add(new SizeUpgrade("any drink"));
        return catalog;
    }

    public void add(T reward) {
        if (rewards.size() >= MAX_REWARDS) {
            throw new IllegalStateException("a catalog holds at most " + MAX_REWARDS + " rewards");
        }
        rewards.add(reward);
    }

    public Optional<T> cheapest() {
        return rewards.stream().min(Comparator.comparingInt(Reward::costInStamps));
    }

    int size() {
        return rewards.size();
    }
}
