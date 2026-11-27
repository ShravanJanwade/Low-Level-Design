package dailygrind.catering;

/** Repeats a standing catering order for the next week. */
public final class StandingOrders {
    public CateringOrder repeat(CateringOrder lastWeek) {
        return new CateringOrder(lastWeek);
    }
}
