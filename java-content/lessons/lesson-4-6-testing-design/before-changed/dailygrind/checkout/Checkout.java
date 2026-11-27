package dailygrind.checkout;

/** Takes payment for an order, through a PayFast client it creates for itself. */
public class Checkout {
    private final PayFastClient payFast = new PayFastClient();

    public String pay(long totalCents) {
        if (totalCents <= 0) {
            throw new IllegalArgumentException("Nothing to pay: " + totalCents);
        }
        try {
            return "PAID " + totalCents + " (" + payFast.pay(totalCents) + ")";
        } catch (IllegalStateException e) {
            return "DECLINED: ask for another card";
        }
    }
}
