package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A Daily Grind gift card. The till charges it and the phone app tops it up. */
public final class GiftCard {
    private final String number;
    private long balanceCents;
    private final List<String> history = new ArrayList<>();

    public GiftCard(String number, long balanceCents) {
        this.number = Objects.requireNonNull(number, "number");
        this.balanceCents = balanceCents;
    }

    /** Adds money to the card. */
    public void topUp(long cents) {
        balanceCents += cents;
        history.add("top-up " + cents);
    }

    /** Takes a payment and returns the balance left. */
    public long pay(long cents) {
        if (balanceCents < cents) {
            throw new InsufficientBalanceException(balanceCents, cents);
        }
        balanceCents -= cents;
        history.add("paid " + cents);
        return balanceCents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public List<String> history() {
        return List.copyOf(history);
    }
}
