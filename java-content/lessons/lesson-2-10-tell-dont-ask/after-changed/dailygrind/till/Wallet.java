package dailygrind.till;

/** The money a customer carries, in cents. Money only leaves through take. */
public final class Wallet {
    private long balanceCents;

    public Wallet(long balanceCents) {
        if (balanceCents < 0) {
            throw new IllegalArgumentException("A wallet cannot start below zero");
        }
        this.balanceCents = balanceCents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public void take(long amountCents) {
        if (amountCents > balanceCents) {
            throw new IllegalStateException("Only " + balanceCents + " cents in the wallet");
        }
        balanceCents -= amountCents;
    }
}
