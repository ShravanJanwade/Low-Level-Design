package matchingengine.engine;

import matchingengine.model.Trade;

/** Hears every trade the engine makes: each symbol's trades in order, and never two of one symbol at once. */
@FunctionalInterface
public interface TradeListener {
    void onTrade(String symbol, Trade trade);
}
