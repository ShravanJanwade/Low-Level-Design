package matchingengine.model;

/** How an order is priced: a limit order names its worst price, and a market order takes any price. */
public enum OrderType {
    LIMIT,
    MARKET
}
