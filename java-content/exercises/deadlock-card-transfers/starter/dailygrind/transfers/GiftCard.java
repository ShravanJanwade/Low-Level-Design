package dailygrind.transfers;

import java.util.Objects;

/** A customer's gift card. Its own lock (synchronized) guards the balance and today's total sent. */
public final class GiftCard {
    private final int number;
    private final String owner;
    private long balanceCents; // guarded by this
    private long sentTodayCents; // guarded by this

    public GiftCard(int number, String owner, long balanceCents) {
        this.number = number;
        this.owner = Objects.requireNonNull(owner, "owner");
        this.balanceCents = balanceCents;
    }

    /** The card's number. No two cards share one. */
    public int number() {
        return number;
    }

    public String owner() {
        return owner;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }

    public synchronized long sentTodayCents() {
        return sentTodayCents;
    }

    /** Takes credit off the card, or throws TransferRefusedException if there is not enough. */
    synchronized void withdraw(long cents) {
        if (cents > balanceCents) {
            throw new TransferRefusedException(owner + "'s card has only " + balanceCents + " cents");
        }
        balanceCents -= cents;
        sentTodayCents += cents;
    }

    synchronized void deposit(long cents) {
        balanceCents += cents;
    }

    @Override
    public String toString() {
        return owner + "'s card #" + number;
    }
}
