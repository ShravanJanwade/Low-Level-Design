package dailygrind.rewards;

/** A loyalty card: ten stamps earn a free drink. */
public class StampCard {
    static final int STAMPS_PER_DRINK = 10;

    private final String id;
    private int stamps;

    public StampCard(String id, int stamps) {
        this.id = id;
        this.stamps = stamps;
    }

    public String id() {
        return id;
    }

    public int stamps() {
        return stamps;
    }

    /** Returns false, and changes nothing, when the card has too few stamps. */
    public boolean redeemFreeDrink() {
        if (stamps < STAMPS_PER_DRINK) {
            return false;
        }
        stamps -= STAMPS_PER_DRINK;
        return true;
    }
}
