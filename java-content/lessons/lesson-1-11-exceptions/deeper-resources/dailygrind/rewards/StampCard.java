package dailygrind.rewards;

import java.util.Objects;

/** A loyalty card: ten stamps earn a free drink. */
public final class StampCard {
    static final int STAMPS_PER_DRINK = 10;

    private final String id;
    private int stamps;

    public StampCard(String id, int stamps) {
        this.id = Objects.requireNonNull(id, "id");
        if (stamps < 0) {
            throw new IllegalArgumentException("stamps must not be negative: " + stamps);
        }
        this.stamps = stamps;
    }

    public String id() {
        return id;
    }

    public int stamps() {
        return stamps;
    }

    public void redeemFreeDrink() {
        if (stamps < STAMPS_PER_DRINK) {
            throw new NotEnoughStampsException(id, stamps, STAMPS_PER_DRINK);
        }
        stamps -= STAMPS_PER_DRINK;
    }
}
