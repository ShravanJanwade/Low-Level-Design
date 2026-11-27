package dailygrind.stamps;

/** Counts loyalty stamps. Every till adds stamps to the same counter, often at the same moment. */
public interface StampCounter {
    void increment();

    int count();
}
