package vendingmachine;

/** Makes coin handlers by name, although there is only one. */
public final class CoinHandlerFactory {
    private CoinHandlerFactory() {
    }

    public static CoinHandler create(String kind) {
        if (kind.equals("standard")) {
            return new StandardCoinHandler();
        }
        throw new IllegalArgumentException("Unknown coin handler: " + kind);
    }
}
