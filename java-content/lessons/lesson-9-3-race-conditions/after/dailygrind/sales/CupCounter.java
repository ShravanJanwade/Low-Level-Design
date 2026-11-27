package dailygrind.sales;

/** Today's cup count, shared by every till. It changes its own number; callers only ask. */
public final class CupCounter {
    private int cups;

    /** Records one cup sold. The whole read-modify-write lives here, in one place. */
    public void record() {
        cups++;
    }

    public int total() {
        return cups;
    }
}
