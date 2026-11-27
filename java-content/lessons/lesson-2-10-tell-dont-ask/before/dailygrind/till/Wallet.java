package dailygrind.till;

/** The money a customer carries, in cents. Anyone holding it can read or reset the balance. */
public class Wallet {
    private long balanceCents;

    public Wallet(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public void setBalanceCents(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}
