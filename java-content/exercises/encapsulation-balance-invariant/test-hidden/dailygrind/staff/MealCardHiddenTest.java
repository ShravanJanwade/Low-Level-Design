package dailygrind.staff;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Meal cards, hidden cases")
class MealCardHiddenTest {
    @Test
    @DisplayName("a card cannot open with a negative balance")
    void negativeOpeningRefused() {
        assertThrows(IllegalArgumentException.class, () -> new MealCard("Maya", -1));
    }

    @Test
    @DisplayName("spending the exact balance leaves 0")
    void spendEverything() {
        MealCard card = new MealCard("Maya", 450);

        card.spend(450);

        assertEquals(0, card.balanceCents());
    }

    @Test
    @DisplayName("spending 0 cents or less is refused")
    void nonPositiveSpendRefused() {
        MealCard card = new MealCard("Maya", 450);

        assertThrows(IllegalArgumentException.class, () -> card.spend(0));
        assertThrows(IllegalArgumentException.class, () -> card.spend(-50));
    }

    @Test
    @DisplayName("topping up 0 cents or less is refused")
    void nonPositiveTopUpRefused() {
        MealCard card = new MealCard("Maya", 450);

        assertThrows(IllegalArgumentException.class, () -> card.topUp(0));
        assertThrows(IllegalArgumentException.class, () -> card.topUp(-50));
    }

    @Test
    @DisplayName("a refused purchase leaves the balance unchanged")
    void refusedSpendChangesNothing() {
        MealCard card = new MealCard("Maya", 450);

        assertThrows(IllegalArgumentException.class, () -> card.spend(451));

        assertEquals(450, card.balanceCents());
    }

    @Test
    @DisplayName("the till charges the card it is given")
    void tillCharges() {
        MealCard card = new MealCard("Sam", 1_000);

        new StaffTill().charge(card, 450);

        assertEquals(550, card.balanceCents());
    }

    @Test
    @DisplayName("a card needs an owner")
    void ownerRequired() {
        assertThrows(NullPointerException.class, () -> new MealCard(null, 0));
    }
}
