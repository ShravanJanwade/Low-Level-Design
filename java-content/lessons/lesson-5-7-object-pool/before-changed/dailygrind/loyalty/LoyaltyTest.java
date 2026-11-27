package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty stamps")
class LoyaltyTest {
    private static final String KEY = "daily-grind-key";

    @Test
    @DisplayName("each visit adds one stamp")
    void visitsAddStamps() {
        LoyaltyServer server = new LoyaltyServer(KEY);
        Till till = new Till(server, KEY);

        till.recordVisit("Maya");
        till.recordVisit("Maya");

        assertEquals(2, new RewardsBoard(server, KEY).stampsFor("Maya"));
    }

    @Test
    @DisplayName("a customer with no visits has no stamps")
    void noVisits() {
        assertEquals(0, new RewardsBoard(new LoyaltyServer(KEY), KEY).stampsFor("Lee"));
    }
}
