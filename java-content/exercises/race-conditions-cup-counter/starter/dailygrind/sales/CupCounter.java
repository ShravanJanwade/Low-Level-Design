package dailygrind.sales;

/** Counts the cups the café sells today. Every till records its sales on the one shared counter. */
public interface CupCounter {
    /** Records one cup sold. Many tills may call this at the same time. */
    void record();

    /** The number of cups recorded so far. */
    int total();
}
