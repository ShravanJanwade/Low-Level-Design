package connectionpool.pool;

import connectionpool.db.Connection;
import java.time.Duration;
import java.time.Instant;

/** A connection waiting in the pool, and when it was given back. */
record IdleConnection(Connection connection, Instant since) {
    boolean idleLongerThan(Duration limit, Instant now) {
        return Duration.between(since, now).compareTo(limit) > 0;
    }
}
