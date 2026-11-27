package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty card, hidden cases")
class LoyaltyCardHiddenTest {
    @Test
    @DisplayName("a new card has no stamps and no free drink")
    void newCardIsEmpty() {
        LoyaltyCard card = new LoyaltyCard();
        assertEquals(0, card.stamps());
        assertFalse(card.hasFreeDrink());
    }

    @Test
    @DisplayName("stamps add up across visits")
    void stampsAddUp() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(4);
        card.buy(3);
        assertEquals(7, card.stamps());
    }

    @Test
    @DisplayName("twenty stamps pay for two free drinks")
    void twentyStampsTwoDrinks() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(20);
        card.redeemFreeDrink();
        card.redeemFreeDrink();
        assertEquals(0, card.stamps());
        assertFalse(card.hasFreeDrink());
    }

    @Test
    @DisplayName("buying no drinks is refused")
    void noDrinksRefused() {
        assertThrows(IllegalArgumentException.class, () -> new LoyaltyCard().buy(0));
    }

    @Test
    @DisplayName("a refused free drink keeps the stamps")
    void refusedFreeDrinkKeepsStamps() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(4);
        assertThrows(IllegalStateException.class, card::redeemFreeDrink);
        assertEquals(4, card.stamps());
    }
}
