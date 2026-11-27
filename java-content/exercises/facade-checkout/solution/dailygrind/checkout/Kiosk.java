package dailygrind.checkout;

import java.util.Objects;

/** The self-service kiosk. It places every order through the checkout facade. */
public final class Kiosk {
    private final CheckoutFacade checkout;

    public Kiosk(CheckoutFacade checkout) {
        this.checkout = Objects.requireNonNull(checkout, "checkout");
    }

    public String order(String customer, String item, long priceCents, String card) {
        try {
            return "Paid " + checkout.placeOrder(customer, item, priceCents, card).paymentId();
        } catch (OutOfStockException e) {
            return "Sorry, " + item + " is sold out";
        } catch (PaymentDeclinedException e) {
            return "Card declined";
        }
    }
}
