package dailygrind.workshops;

/** The card provider. A charge goes over the network, so it can take a while. Leave as it is. */
public interface PaymentGateway {
    /** Charges the customer; the reference appears on their card statement. Throws if declined. */
    void charge(String customer, long amountCents, String reference);
}
