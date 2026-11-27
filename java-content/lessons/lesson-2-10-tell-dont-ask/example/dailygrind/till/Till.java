package dailygrind.till;

/** Rings up orders. It tells the customer to pay and never touches their wallet. */
public final class Till {
    public void charge(Customer customer, long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("Charge a positive amount");
        }
        customer.pay(amountCents);
    }
}
