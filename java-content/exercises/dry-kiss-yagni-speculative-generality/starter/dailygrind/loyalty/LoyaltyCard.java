package dailygrind.loyalty;

import java.util.ArrayList;
import java.util.List;

/** A loyalty card, built so that any reward program we might run one day can plug in. */
public class LoyaltyCard {
    private final RewardRule rule;
    private final LoyaltyOptions options;
    private final List<LoyaltyListener> listeners = new ArrayList<>();
    private int stamps;

    public LoyaltyCard() {
        this(RewardRuleFactory.create("ONE_PER_DRINK"), LoyaltyOptions.forTier("standard"));
    }

    public LoyaltyCard(RewardRule rule, LoyaltyOptions options) {
        this.rule = rule;
        this.options = options;
    }

    /** For integrations we may build later. */
    public void addListener(LoyaltyListener listener) {
        listeners.add(listener);
    }

    /** Adds the stamps the reward rule gives for these drinks. */
    public void buy(int drinks) {
        if (drinks <= 0) {
            throw new IllegalArgumentException("Buy at least one drink");
        }
        stamps += rule.stampsFor(drinks);
        for (LoyaltyListener listener : listeners) {
            listener.onStamp(stamps);
        }
    }

    public int stamps() {
        return stamps;
    }

    public boolean hasFreeDrink() {
        return stamps >= options.stampsPerFreeDrink();
    }

    /** Spends a free drink's worth of stamps. */
    public void redeemFreeDrink() {
        if (!hasFreeDrink()) {
            throw new IllegalStateException(
                    "A free drink takes " + options.stampsPerFreeDrink() + " stamps");
        }
        stamps -= options.stampsPerFreeDrink();
    }
}
