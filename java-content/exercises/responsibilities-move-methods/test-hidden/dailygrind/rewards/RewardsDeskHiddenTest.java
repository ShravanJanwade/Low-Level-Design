package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RewardsDesk, hidden cases")
class RewardsDeskHiddenTest {
    @Test
    @DisplayName("redeeming without ten stamps is refused")
    void tooFewStamps() {
        RewardsDesk desk = new RewardsDesk();
        desk.join("C-42");
        desk.stamp("C-42", 9);
        assertThrows(IllegalStateException.class, () -> desk.redeem("C-42"));
        assertEquals(9, desk.stampsOf("C-42"));
    }

    @Test
    @DisplayName("stamps beyond ten carry over after each redemption")
    void carryOver() {
        RewardsDesk desk = new RewardsDesk();
        desk.join("C-42");
        desk.stamp("C-42", 25);
        desk.redeem("C-42");
        desk.redeem("C-42");
        assertEquals(5, desk.stampsOf("C-42"));
    }

    @Test
    @DisplayName("an unknown member is rejected")
    void unknownMember() {
        assertThrows(IllegalArgumentException.class, () -> new RewardsDesk().stamp("C-99", 1));
    }

    @Test
    @DisplayName("each member's card is kept apart")
    void separateCards() {
        RewardsDesk desk = new RewardsDesk();
        desk.join("C-42");
        desk.join("C-43");
        desk.stamp("C-42", 4);
        assertEquals(0, desk.stampsOf("C-43"));
        assertEquals(10, desk.stampsUntilFreeDrink("C-43"));
    }
}
