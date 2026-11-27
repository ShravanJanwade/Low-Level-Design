package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty stamps")
class LoyaltyTest {
    private static final String KEY = "daily-grind-key";

    @Test
    @DisplayName("each visit adds one stamp")
    void visitsAddStamps() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer(KEY);
        ConnectionPool pool = new ConnectionPool(2, () -> server.connect(KEY));
        Till till = new Till(pool);

        till.recordVisit("Maya");
        till.recordVisit("Maya");

        assertEquals(2, new RewardsBoard(pool).stampsFor("Maya"));
    }

    @Test
    @DisplayName("a customer with no visits has no stamps")
    void noVisits() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer(KEY);
        ConnectionPool pool = new ConnectionPool(1, () -> server.connect(KEY));

        assertEquals(0, new RewardsBoard(pool).stampsFor("Lee"));
    }

    @Test
    @DisplayName("a hundred visits reuse the same two connections")
    void reusesConnections() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer(KEY);
        Till till = new Till(new ConnectionPool(2, () -> server.connect(KEY)));

        for (int visit = 0; visit < 100; visit++) {
            till.recordVisit("Sam");
        }

        assertEquals(2, server.opened());
    }
}
