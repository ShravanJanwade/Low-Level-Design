package dailygrind.loyalty;

import java.util.Objects;

/** Records a loyalty stamp for each sale. */
public final class Till {
    private final LoyaltyServer server;
    private final String apiKey;

    public Till(LoyaltyServer server, String apiKey) {
        this.server = Objects.requireNonNull(server, "server");
        this.apiKey = Objects.requireNonNull(apiKey, "apiKey");
    }

    public void recordVisit(String customer) {
        LoyaltyConnection connection = server.connect(apiKey);
        connection.addStamp(customer);
    }
}
