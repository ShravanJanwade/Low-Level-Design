package matchingengine.model;

/**
 * How an order is priced and how long it lives: a limit order rests until filled, a market order takes
 * any price now, and a fill-or-kill order trades its whole quantity now or not at all.
 */
public enum OrderType {
    LIMIT,
    MARKET,
    FILL_OR_KILL
}
