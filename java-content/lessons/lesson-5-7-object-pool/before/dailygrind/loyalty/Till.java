package dailygrind.loyalty;

import java.util.Objects;

/** Records a loyalty stamp for each sale. */
public final class Till {
    private final LoyaltyServer server;

    public Till(LoyaltyServer server) {
        this.server = Objects.requireNonNull(server, "server");
    }

    public void recordVisit(String customer) {
        LoyaltyConnection connection = server.connect();
        connection.addStamp(customer);
    }
}
