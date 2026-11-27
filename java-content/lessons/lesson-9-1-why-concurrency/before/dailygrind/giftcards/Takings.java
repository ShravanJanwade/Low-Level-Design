package dailygrind.giftcards;

/** The money the café took today, across every till. */
public final class Takings {
    private long totalCents;

    public void add(long cents) {
        totalCents += cents;
    }

    public long totalCents() {
        return totalCents;
    }
}
