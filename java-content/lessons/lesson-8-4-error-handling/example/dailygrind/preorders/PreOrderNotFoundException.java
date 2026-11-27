package dailygrind.preorders;

/** A domain error: no pre-order has this ID, because it was never placed or was already collected. */
public final class PreOrderNotFoundException extends PreOrderException {
    private final String preOrderId;

    public PreOrderNotFoundException(String preOrderId) {
        super("No pre-order " + preOrderId + "; it may have been collected already");
        this.preOrderId = preOrderId;
    }

    public String preOrderId() {
        return preOrderId;
    }
}
