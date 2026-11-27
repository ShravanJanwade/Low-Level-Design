package dailygrind.loyalty;

import java.util.Objects;

/** A till that borrows pooled connections, carelessly. */
public final class Till {
    private final ConnectionPool pool;

    public Till(ConnectionPool pool) {
        this.pool = Objects.requireNonNull(pool, "pool");
    }

    public void recordVisit(String customer) throws InterruptedException {
        LoyaltyConnection connection = pool.lease();
        connection.addStamp(customer);
        pool.giveBack(connection);
    }

    public int stampsFor(String customer) throws InterruptedException {
        LoyaltyConnection connection = pool.lease();
        pool.giveBack(connection);
        return connection.stamps(customer);
    }

    public void recordVisits(String customer, int visits) throws InterruptedException {
        LoyaltyConnection connection = pool.lease();
        try {
            for (int visit = 0; visit < visits; visit++) {
                connection.addStamp(customer);
            }
        } finally {
            pool.giveBack(connection);
        }
    }
}
