package dailygrind.giftcards;

/** The money the café took today, across every till, added to from several threads. */
public final class Takings {
    private long totalCents; // guarded by this

    public synchronized void add(long cents) {
        totalCents += cents;
    }

    public synchronized long totalCents() {
        return totalCents;
    }
}
