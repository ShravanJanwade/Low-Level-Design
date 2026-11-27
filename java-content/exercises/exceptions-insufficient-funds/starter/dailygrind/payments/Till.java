package dailygrind.payments;

import java.util.Objects;

/** The till: the layer that talks to customers. */
public final class Till {
    private final CheckoutService checkout;

    public Till(CheckoutService checkout) {
        this.checkout = Objects.requireNonNull(checkout, "checkout");
    }

    /** The text the screen shows after the customer taps their card. */
    public String pay(PrepaidCard card, String drink, long priceCents) {
        checkout.checkout(card, drink, priceCents);
        return "Enjoy your " + drink;
    }
}
