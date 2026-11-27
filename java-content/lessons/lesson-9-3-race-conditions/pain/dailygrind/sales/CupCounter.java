package dailygrind.sales;

/** Counts the cups the café sells today. Every till shares the one counter. */
public final class CupCounter {
    private int cups;

    /** Records one cup sold. */
    public void record() {
        cups++;
    }

    public int total() {
        return cups;
    }
}
