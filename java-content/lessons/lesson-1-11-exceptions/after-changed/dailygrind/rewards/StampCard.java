package dailygrind.rewards;

/** A loyalty card: ten stamps earn a free drink. */
public class StampCard {
    static final int STAMPS_PER_DRINK = 10;

    private final String id;
    private int stamps;
    private boolean frozen;

    public StampCard(String id, int stamps) {
        this.id = id;
        this.stamps = stamps;
    }

    public String id() {
        return id;
    }

    public void freeze() {
        frozen = true;
    }

    public void redeemFreeDrink() {
        if (frozen) {
            throw new CardFrozenException(id);
        }
        if (stamps < STAMPS_PER_DRINK) {
            throw new NotEnoughStampsException(id, stamps, STAMPS_PER_DRINK);
        }
        stamps -= STAMPS_PER_DRINK;
    }
}
