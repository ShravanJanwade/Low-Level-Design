package dailygrind.fulfillment;

/** A server brings the order to the table, for a 10% service charge. */
public final class TableService implements Fulfillment {
    private static final int SERVICE_PERCENT = 10;

    @Override
    public long feeCents(long subtotalCents) {
        return subtotalCents * SERVICE_PERCENT / 100;
    }

    @Override
    public int prepMinutes() {
        return 8;
    }

    @Override
    public String label() {
        return "Table service";
    }
}
