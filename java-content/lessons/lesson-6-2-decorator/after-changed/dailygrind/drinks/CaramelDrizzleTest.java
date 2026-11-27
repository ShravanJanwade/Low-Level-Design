package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CaramelDrizzle")
class CaramelDrizzleTest {
    @Test
    @DisplayName("adds 50 cents to an espresso")
    void addsFiftyCents() {
        assertEquals(350, new CaramelDrizzle(new Espresso()).priceCents());
    }

    @Test
    @DisplayName("goes on top of a signature drink")
    void wrapsASignatureDrink() {
        assertEquals(
                "Espresso, oat milk, vanilla syrup, whipped cream, caramel drizzle",
                new CaramelDrizzle(Menu.vanillaCloud()).description());
    }
}
