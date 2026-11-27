package dailygrind.staff;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Meal cards")
class MealCardTest {
    @Test
    @DisplayName("spending takes the price off the balance")
    void spendingSubtracts() {
        MealCard card = new MealCard("Maya", 1_000);

        card.spend(450);

        assertEquals(550, card.balanceCents());
    }

    @Test
    @DisplayName("topping up adds to the balance")
    void topUpAdds() {
        MealCard card = new MealCard("Maya", 1_000);

        card.topUp(300);

        assertEquals(1_300, card.balanceCents());
    }

    @Test
    @DisplayName("the till refuses a purchase the card can't cover, and the balance stays the same")
    void tillRefusesOverspending() {
        MealCard card = new MealCard("Maya", 500);
        StaffTill till = new StaffTill();

        assertThrows(IllegalArgumentException.class, () -> till.charge(card, 600));

        assertEquals(500, card.balanceCents());
    }

    @Test
    @DisplayName("the weekly allowance adds 2,500 cents to every card")
    void allowanceForEveryone() {
        MealCard maya = new MealCard("Maya", 0);
        MealCard sam = new MealCard("Sam", 700);

        new WeeklyAllowance().payOut(List.of(maya, sam));

        assertEquals(2_500, maya.balanceCents());
        assertEquals(3_200, sam.balanceCents());
    }
}
