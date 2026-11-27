package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;

/** A gift card that means to protect its data, but leaves three ways in. */
public class GiftCard {
    public long balanceCents;
    private final List<Long> payments = new ArrayList<>();

    public void spend(long cents) {
        if (cents > balanceCents) {
            throw new IllegalArgumentException("not enough on the card");
        }
        balanceCents -= cents;
        payments.add(cents);
    }

    public void setBalanceCents(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public List<Long> payments() {
        return payments;
    }
}
