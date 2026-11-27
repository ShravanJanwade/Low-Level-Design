package dailygrind.loyalty;

import java.util.Objects;

/** Records a loyalty stamp for each sale, on a connection borrowed from the pool. */
public final class Till {
    private final ConnectionPool pool;

    public Till(ConnectionPool pool) {
        this.pool = Objects.requireNonNull(pool, "pool");
    }

    public void recordVisit(String customer) throws InterruptedException {
        LoyaltyConnection connection = pool.lease();
        try {
            connection.addStamp(customer);
        } finally {
            pool.giveBack(connection);
        }
    }
}
