package dailygrind.giftcards;

import java.util.Objects;

/** One till. It charges gift cards and adds what it took to the shared takings. */
public final class Till {
    private final Takings takings;

    public Till(Takings takings) {
        this.takings = Objects.requireNonNull(takings, "takings");
    }

    /** Charges the card; true if the payment went through. */
    public boolean charge(GiftCard card, long amountCents) {
        if (!card.pay(amountCents)) {
            return false;
        }
        takings.add(amountCents);
        return true;
    }
}
