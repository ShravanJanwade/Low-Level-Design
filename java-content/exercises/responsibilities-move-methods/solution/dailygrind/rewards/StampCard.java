package dailygrind.rewards;

import java.util.Objects;

/** A loyalty member's stamp card. It holds the stamps, so it owns every rule about them. */
public final class StampCard {
    private static final int STAMPS_PER_FREE_DRINK = 10;

    private final String memberId;
    private int stamps;

    public StampCard(String memberId) {
        this.memberId = Objects.requireNonNull(memberId, "memberId");
    }

    public void addStamps(int drinks) {
        stamps += drinks;
    }

    public boolean freeDrinkDue() {
        return stamps >= STAMPS_PER_FREE_DRINK;
    }

    public int stampsUntilFreeDrink() {
        return Math.max(STAMPS_PER_FREE_DRINK - stamps, 0);
    }

    public void redeemFreeDrink() {
        if (!freeDrinkDue()) {
            throw new IllegalStateException(memberId + " has only " + stamps + " stamps");
        }
        stamps -= STAMPS_PER_FREE_DRINK;
    }

    public String memberId() {
        return memberId;
    }

    public int stamps() {
        return stamps;
    }
}
