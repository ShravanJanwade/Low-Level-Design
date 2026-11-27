package dailygrind.stamps;

import java.util.Objects;

/** Counts the stamps a promotion hands out. It holds a StampCard and forwards to it instead of extending it. */
public final class PromoCard {
    private final StampCard card;
    private int given;

    public PromoCard(StampCard card) {
        this.card = Objects.requireNonNull(card, "card");
    }

    public void stamp() {
        given++;
        card.stamp();
    }

    public void stampAll(int drinks) {
        given += drinks;
        card.stampAll(drinks);
    }

    public int stamps() {
        return card.stamps();
    }

    public int given() {
        return given;
    }
}
