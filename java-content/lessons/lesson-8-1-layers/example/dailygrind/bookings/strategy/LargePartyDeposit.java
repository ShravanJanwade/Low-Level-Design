package dailygrind.bookings.strategy;

/** Parties of six or more pay 5.00 a guest up front; smaller parties pay nothing. */
public final class LargePartyDeposit implements DepositPolicy {
    private static final int LARGE_PARTY = 6;
    private static final long CENTS_PER_GUEST = 500;

    @Override
    public long depositCents(int partySize) {
        return partySize >= LARGE_PARTY ? CENTS_PER_GUEST * partySize : 0;
    }
}
