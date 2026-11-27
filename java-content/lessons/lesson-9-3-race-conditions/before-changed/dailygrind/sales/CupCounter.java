package dailygrind.sales;

/**
 * Today's cup count, shared by every till. A caller that reads and then writes must hold this
 * counter's lock around both calls, or a sale can be lost.
 */
public final class CupCounter {
    private int cups; // guarded by this

    public synchronized int getCups() {
        return cups;
    }

    public synchronized void setCups(int cups) {
        this.cups = cups;
    }
}
