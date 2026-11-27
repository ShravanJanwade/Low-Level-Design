package matchingengine.model;

/** Which way an order trades: a buy takes from the sells, and a sell from the buys. */
public enum Side {
    BUY,
    SELL;

    /** The side an order of this side trades against. */
    public Side opposite() {
        return this == BUY ? SELL : BUY;
    }
}
