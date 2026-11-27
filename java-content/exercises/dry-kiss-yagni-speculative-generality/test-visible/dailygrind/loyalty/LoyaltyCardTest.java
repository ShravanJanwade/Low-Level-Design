package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty card")
class LoyaltyCardTest {
    @Test
    @DisplayName("each drink earns one stamp")
    void oneStampPerDrink() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(3);
        assertEquals(3, card.stamps());
    }

    @Test
    @DisplayName("ten stamps earn a free drink")
    void tenStampsEarnAFreeDrink() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(10);
        assertTrue(card.hasFreeDrink());
    }

    @Test
    @DisplayName("nine stamps are not enough")
    void nineStampsAreNotEnough() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(9);
        assertFalse(card.hasFreeDrink());
    }

    @Test
    @DisplayName("a free drink spends ten stamps")
    void freeDrinkSpendsTen() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(12);
        card.redeemFreeDrink();
        assertEquals(2, card.stamps());
    }

    @Test
    @DisplayName("a free drink without enough stamps is refused")
    void freeDrinkTooEarly() {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(4);
        assertThrows(IllegalStateException.class, card::redeemFreeDrink);
    }
}
