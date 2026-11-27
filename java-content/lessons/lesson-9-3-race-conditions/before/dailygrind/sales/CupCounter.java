package dailygrind.sales;

/** Today's cup count, shared by every till. Callers read it and write it back themselves. */
public final class CupCounter {
    private int cups;

    public int getCups() {
        return cups;
    }

    public void setCups(int cups) {
        this.cups = cups;
    }
}
