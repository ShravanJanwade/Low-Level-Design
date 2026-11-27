package dailygrind.rewards;

import java.util.Objects;

/** The till: the one layer that talks to customers, so it is the one that catches. */
public final class Till {
    private final RewardsService rewards;

    public Till(RewardsService rewards) {
        this.rewards = Objects.requireNonNull(rewards, "rewards");
    }

    public String redeem(String cardId) {
        if (rewards.findCard(cardId).isEmpty()) {
            return "No card " + cardId + ". Check the number?";
        }
        try {
            rewards.redeem(cardId);
            return "Free drink for " + cardId;
        } catch (NotEnoughStampsException e) {
            return "Not yet: " + e.missing() + " more stamps for a free drink";
        }
    }
}
