package dailygrind.cards;

/** Something a customer can spend at the till. */
public interface Redeemable {
    long redeem(long amountCents);
}
