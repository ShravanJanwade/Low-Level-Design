package dailygrind.channels;

/** Delivery by courier: one flat fee, and the cups travel in a sealed bag. */
public final class Delivery implements OrderChannel {
    private static final long DELIVERY_FEE_CENTS = 299;

    @Override
    public long feeCents(int drinks) {
        return DELIVERY_FEE_CENTS;
    }

    @Override
    public String packaging() {
        return "paper cups in a sealed bag";
    }
}
