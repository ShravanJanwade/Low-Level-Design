package dailygrind.transfers;

import java.util.Objects;

/** Moves credit between gift cards, locking both in card-number order to rule out deadlock. */
public final class CardTransfers {
    private final FraudCheck fraudCheck;

    public CardTransfers(FraudCheck fraudCheck) {
        this.fraudCheck = Objects.requireNonNull(fraudCheck, "fraudCheck");
    }

    /** Moves cents from one card to another, or throws TransferRefusedException and changes nothing. */
    public void transfer(GiftCard from, GiftCard to, long cents) {
        Objects.requireNonNull(from, "from");
        Objects.requireNonNull(to, "to");
        if (from == to) {
            throw new IllegalArgumentException("a card cannot send credit to itself");
        }
        if (cents <= 0) {
            throw new IllegalArgumentException("cents must be positive, got " + cents);
        }
        GiftCard first = from.number() < to.number() ? from : to;
        GiftCard second = first == from ? to : from;
        synchronized (first) {
            synchronized (second) {
                if (!fraudCheck.allows(from, cents)) {
                    throw new TransferRefusedException("the fraud check stopped this transfer");
                }
                from.withdraw(cents);
                to.deposit(cents);
            }
        }
    }
}
