package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty stamps")
class LoyaltyTest {
    @Test
    @DisplayName("each visit adds one stamp")
    void visitsAddStamps() {
        LoyaltyServer server = new LoyaltyServer();
        Till till = new Till(server);

        till.recordVisit("Maya");
        till.recordVisit("Maya");

        assertEquals(2, new RewardsBoard(server).stampsFor("Maya"));
    }

    @Test
    @DisplayName("a customer with no visits has no stamps")
    void noVisits() {
        assertEquals(0, new RewardsBoard(new LoyaltyServer()).stampsFor("Lee"));
    }
}
