package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty stamps")
class LoyaltyTest {
    @Test
    @DisplayName("each visit adds one stamp")
    void visitsAddStamps() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer();
        ConnectionPool pool = new ConnectionPool(2, server::connect);
        Till till = new Till(pool);

        till.recordVisit("Maya");
        till.recordVisit("Maya");

        assertEquals(2, new RewardsBoard(pool).stampsFor("Maya"));
    }

    @Test
    @DisplayName("a customer with no visits has no stamps")
    void noVisits() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer();

        assertEquals(0, new RewardsBoard(new ConnectionPool(1, server::connect)).stampsFor("Lee"));
    }

    @Test
    @DisplayName("a hundred visits reuse the same two connections")
    void reusesConnections() throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer();
        Till till = new Till(new ConnectionPool(2, server::connect));

        for (int visit = 0; visit < 100; visit++) {
            till.recordVisit("Sam");
        }

        assertEquals(2, server.opened());
    }
}
