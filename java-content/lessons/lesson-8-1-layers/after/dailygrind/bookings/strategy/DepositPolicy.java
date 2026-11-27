package dailygrind.bookings.strategy;

/** Decides the deposit a party pays when it books. */
public interface DepositPolicy {
    long depositCents(int partySize);
}
