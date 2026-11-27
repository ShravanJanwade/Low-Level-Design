package dailygrind.loyalty;

import java.util.Objects;

/** Shows customers how many stamps they have collected. */
public final class RewardsBoard {
    private final LoyaltyServer server;

    public RewardsBoard(LoyaltyServer server) {
        this.server = Objects.requireNonNull(server, "server");
    }

    public int stampsFor(String customer) {
        LoyaltyConnection connection = server.connect();
        return connection.stamps(customer);
    }
}
