package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** These tests only talk to RewardsDesk, so they pass before and after you move the methods. */
@DisplayName("RewardsDesk")
class RewardsDeskTest {
    private final RewardsDesk desk = new RewardsDesk();

    @BeforeEach
    void joinAna() {
        desk.join("C-42");
    }

    @Test
    @DisplayName("a new member has no stamps and no free drink yet")
    void newMember() {
        assertEquals(0, desk.stampsOf("C-42"));
        assertFalse(desk.freeDrinkDue("C-42"));
    }

    @Test
    @DisplayName("ten stamps earn a free drink")
    void tenStamps() {
        desk.stamp("C-42", 10);
        assertTrue(desk.freeDrinkDue("C-42"));
    }

    @Test
    @DisplayName("redeeming a free drink uses ten stamps")
    void redeemUsesTen() {
        desk.stamp("C-42", 11);
        desk.redeem("C-42");
        assertEquals(1, desk.stampsOf("C-42"));
    }

    @Test
    @DisplayName("the count to the next free drink goes down and stops at zero")
    void countdown() {
        desk.stamp("C-42", 7);
        assertEquals(3, desk.stampsUntilFreeDrink("C-42"));
        desk.stamp("C-42", 5);
        assertEquals(0, desk.stampsUntilFreeDrink("C-42"));
    }
}
