package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty rewards")
class RewardsTest {
    @Test
    @DisplayName("ten stamps earn a free drink at the till")
    void redeemsAtTheTill() {
        assertEquals("Free drink for C-43", new Till().redeem(new StampCard("C-43", 12)));
    }

    @Test
    @DisplayName("the till turns down a card with too few stamps")
    void tillRefuses() {
        assertEquals("Card C-42 has 7 of 10 stamps", new Till().redeem(new StampCard("C-42", 7)));
    }

    @Test
    @DisplayName("the app turns down a card with too few stamps")
    void appRefuses() {
        assertEquals("Card C-42 has 7 of 10 stamps", new MobileApp().redeem(new StampCard("C-42", 7)));
    }

    @Test
    @DisplayName("a frozen card cannot be redeemed, and the till says why")
    void frozenCard() {
        StampCard card = new StampCard("C-45", 15);
        card.freeze();
        assertEquals("Card C-45 is frozen. Ask a barista for help.", new Till().redeem(card));
    }
}
