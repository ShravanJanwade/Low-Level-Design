package dailygrind.rewards;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Finds cards and redeems rewards. Rule violations pass through to whoever can explain them. */
public final class RewardsService {
    private final Map<String, StampCard> cards = new HashMap<>();

    public void register(StampCard card) {
        cards.put(card.id(), card);
    }

    public Optional<StampCard> findCard(String id) {
        return Optional.ofNullable(cards.get(id));
    }

    public void redeem(String cardId) {
        StampCard card =
                findCard(cardId).orElseThrow(() -> new IllegalArgumentException("Unknown card " + cardId));
        card.redeemFreeDrink();
    }
}
