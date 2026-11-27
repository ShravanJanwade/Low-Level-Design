package dailygrind.staff;

/** A barista's meal card: the café tops it up each week, and baristas spend it on food and drinks. */
public class MealCard {
    public String owner;
    public long balanceCents;

    public MealCard(String owner, long balanceCents) {
        this.owner = owner;
        this.balanceCents = balanceCents;
    }

    public void setBalanceCents(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public void spend(long cents) {
        throw new UnsupportedOperationException("Take cents off the balance; refuse 0 or less, and more than the balance");
    }

    public void topUp(long cents) {
        throw new UnsupportedOperationException("Add cents to the balance; refuse amounts of 0 or less");
    }
}
