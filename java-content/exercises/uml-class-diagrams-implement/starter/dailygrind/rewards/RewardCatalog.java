package dailygrind.rewards;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** The rewards a member can choose from. */
public class RewardCatalog {
    public final int maxRewards = 20;
    public List<Reward> rewards = new ArrayList<>();

    public RewardCatalog withHouseRewards() {
        RewardCatalog catalog = new RewardCatalog();
        catalog.add(new FreeDrink("latte"));
        catalog.add(new SizeUpgrade("any drink"));
        return catalog;
    }

    public void add(Reward reward) {
        if (rewards.size() >= maxRewards) {
            throw new IllegalStateException("a catalog holds at most " + maxRewards + " rewards");
        }
        rewards.add(reward);
    }

    public Optional<Reward> cheapest() {
        throw new UnsupportedOperationException("Return the reward that costs the fewest stamps");
    }

    public int size() {
        return rewards.size();
    }
}
