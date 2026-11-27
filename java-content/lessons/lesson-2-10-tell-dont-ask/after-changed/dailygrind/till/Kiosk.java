package dailygrind.till;

/** The self-service kiosk: sells snacks by telling the customer to pay. */
public final class Kiosk {
    public void sell(Customer customer, long priceCents) {
        customer.pay(priceCents);
    }
}
