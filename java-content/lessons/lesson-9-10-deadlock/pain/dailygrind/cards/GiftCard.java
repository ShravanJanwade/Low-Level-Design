package dailygrind.cards;

import java.util.Objects;

/** A customer's gift card. Code that changes its balance locks the card itself first. */
public final class GiftCard {
    private final int number;
    private final String owner;
    private long balanceCents; // guarded by this card's own lock

    public GiftCard(int number, String owner, long balanceCents) {
        this.number = number;
        this.owner = Objects.requireNonNull(owner, "owner");
        this.balanceCents = balanceCents;
    }

    public int number() {
        return number;
    }

    public String owner() {
        return owner;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }

    /** Takes credit off the card, refusing to go below zero. */
    synchronized void withdraw(long cents) {
        if (cents > balanceCents) {
            throw new IllegalStateException(owner + "'s card has only " + balanceCents + " cents");
        }
        balanceCents -= cents;
    }

    synchronized void deposit(long cents) {
        balanceCents += cents;
    }
}
