package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hot chocolate")
class HotChocolateTest {
    @Test
    @DisplayName("hot chocolate costs 400 cents")
    void hotChocolatePrice() {
        assertEquals(400, new HotChocolate().priceCents());
    }

    @Test
    @DisplayName("hot chocolate is stirred, not brewed")
    void hotChocolateSteps() {
        assertEquals("steam milk, stir in chocolate", new HotChocolate().steps());
    }
}
