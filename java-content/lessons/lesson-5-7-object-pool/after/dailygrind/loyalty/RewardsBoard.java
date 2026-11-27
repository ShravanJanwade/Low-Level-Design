package dailygrind.loyalty;

import java.util.Objects;

/** Shows customers how many stamps they have collected, using a borrowed connection. */
public final class RewardsBoard {
    private final ConnectionPool pool;

    public RewardsBoard(ConnectionPool pool) {
        this.pool = Objects.requireNonNull(pool, "pool");
    }

    public int stampsFor(String customer) throws InterruptedException {
        LoyaltyConnection connection = pool.lease();
        try {
            return connection.stamps(customer);
        } finally {
            pool.giveBack(connection);
        }
    }
}
