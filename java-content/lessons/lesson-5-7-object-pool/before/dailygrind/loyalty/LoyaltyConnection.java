package dailygrind.loyalty;

/** One open connection to the loyalty server: slow to open, cheap to use again. */
public final class LoyaltyConnection {
    private final LoyaltyServer server;
    private final int id;

    LoyaltyConnection(LoyaltyServer server, int id) {
        this.server = server;
        this.id = id;
    }

    public int id() {
        return id;
    }

    public void addStamp(String customer) {
        server.addStamp(customer);
    }

    public int stamps(String customer) {
        return server.stamps(customer);
    }
}
