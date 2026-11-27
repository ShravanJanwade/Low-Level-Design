package dailygrind.rewards;

import java.util.HashMap;
import java.util.Map;

/** Handles the till's loyalty requests, and also does every bit of the stamp card's math. */
public class RewardsDesk {
    private static final int STAMPS_PER_FREE_DRINK = 10;

    private final Map<String, StampCard> cards = new HashMap<>();

    public void join(String memberId) {
        cards.put(memberId, new StampCard(memberId));
    }

    public void stamp(String memberId, int drinks) {
        StampCard card = card(memberId);
        card.setStamps(card.getStamps() + drinks);
    }

    public boolean freeDrinkDue(String memberId) {
        return card(memberId).getStamps() >= STAMPS_PER_FREE_DRINK;
    }

    public int stampsUntilFreeDrink(String memberId) {
        return Math.max(STAMPS_PER_FREE_DRINK - card(memberId).getStamps(), 0);
    }

    public void redeem(String memberId) {
        StampCard card = card(memberId);
        if (card.getStamps() < STAMPS_PER_FREE_DRINK) {
            throw new IllegalStateException(memberId + " has only " + card.getStamps() + " stamps");
        }
        card.setStamps(card.getStamps() - STAMPS_PER_FREE_DRINK);
    }

    public int stampsOf(String memberId) {
        return card(memberId).getStamps();
    }

    private StampCard card(String memberId) {
        StampCard card = cards.get(memberId);
        if (card == null) {
            throw new IllegalArgumentException("Unknown member: " + memberId);
        }
        return card;
    }
}
