package vendingmachine;

import java.util.Set;

/** Accepts the usual coins and refuses anything else. */
public final class StandardCoinHandler implements CoinHandler {
    private static final Set<Long> ACCEPTED_CENTS = Set.of(5L, 10L, 25L, 100L);

    @Override
    public long accept(long coinCents) {
        if (!ACCEPTED_CENTS.contains(coinCents)) {
            throw new IllegalArgumentException("Coin not accepted: " + coinCents + " cents");
        }
        return coinCents;
    }
}
