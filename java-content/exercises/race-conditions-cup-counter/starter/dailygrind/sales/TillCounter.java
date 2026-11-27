package dailygrind.sales;

/** The café's cup counter. Expose its race with a test first, then fix record(). */
public final class TillCounter implements CupCounter {
    private int cups;

    @Override
    public void record() {
        cups++;
    }

    @Override
    public int total() {
        return cups;
    }
}
