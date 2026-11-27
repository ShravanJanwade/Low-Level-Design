package dailygrind.rewards;

import java.util.HashMap;
import java.util.Map;

/** Handles the till's loyalty requests and hands each one to the member's stamp card. */
public final class RewardsDesk {
    private final Map<String, StampCard> cards = new HashMap<>();

    public void join(String memberId) {
        cards.put(memberId, new StampCard(memberId));
    }

    public void stamp(String memberId, int drinks) {
        card(memberId).addStamps(drinks);
    }

    public boolean freeDrinkDue(String memberId) {
        return card(memberId).freeDrinkDue();
    }

    public int stampsUntilFreeDrink(String memberId) {
        return card(memberId).stampsUntilFreeDrink();
    }

    public void redeem(String memberId) {
        card(memberId).redeemFreeDrink();
    }

    public int stampsOf(String memberId) {
        return card(memberId).stamps();
    }

    private StampCard card(String memberId) {
        StampCard card = cards.get(memberId);
        if (card == null) {
            throw new IllegalArgumentException("Unknown member: " + memberId);
        }
        return card;
    }
}
