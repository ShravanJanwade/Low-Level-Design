package dailygrind.cafe;

/** Pays by card. A permitted subclass must be final, sealed or non-sealed. */
public final class CardPayment implements PaymentMethod {
    private final String lastFour;

    public CardPayment(String lastFour) {
        this.lastFour = lastFour;
    }

    @Override
    public String charge(long cents) {
        return cents + " cents on the card ending " + lastFour;
    }
}
