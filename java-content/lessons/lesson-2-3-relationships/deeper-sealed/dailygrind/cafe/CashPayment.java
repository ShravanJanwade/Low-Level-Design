package dailygrind.cafe;

/** Pays in cash. A record is implicitly final, so it can be a permitted subclass. */
public record CashPayment(long tenderedCents) implements PaymentMethod {
    @Override
    public String charge(long cents) {
        return cents + " cents in cash, change " + (tenderedCents - cents);
    }
}
