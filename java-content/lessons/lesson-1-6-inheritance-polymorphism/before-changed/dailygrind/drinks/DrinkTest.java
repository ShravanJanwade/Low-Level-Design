package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drinks")
class DrinkTest {
    @Test
    @DisplayName("an espresso costs 300 cents")
    void espressoPrice() {
        assertEquals(300, new Drink("espresso").priceCents());
    }

    @Test
    @DisplayName("a latte is made with steamed milk")
    void latteSteps() {
        assertEquals("pull a shot, steam milk, pour", new Drink("latte").steps());
    }

    @Test
    @DisplayName("tea steeps for 4 minutes")
    void teaSteps() {
        assertEquals("boil water, steep for 4 minutes", new Drink("tea").steps());
    }

    @Test
    @DisplayName("hot chocolate costs 400 cents")
    void hotChocolatePrice() {
        assertEquals(400, new Drink("hot chocolate").priceCents());
    }

    @Test
    @DisplayName("hot chocolate is stirred, not brewed")
    void hotChocolateSteps() {
        assertEquals("steam milk, stir in chocolate", new Drink("hot chocolate").steps());
    }
}
