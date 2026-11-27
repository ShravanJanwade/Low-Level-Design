package dailygrind.loyalty;

import java.util.Objects;

/** Shows customers how many stamps they have collected. */
public final class RewardsBoard {
    private final LoyaltyServer server;
    private final String apiKey;

    public RewardsBoard(LoyaltyServer server, String apiKey) {
        this.server = Objects.requireNonNull(server, "server");
        this.apiKey = Objects.requireNonNull(apiKey, "apiKey");
    }

    public int stampsFor(String customer) {
        LoyaltyConnection connection = server.connect(apiKey);
        return connection.stamps(customer);
    }
}
