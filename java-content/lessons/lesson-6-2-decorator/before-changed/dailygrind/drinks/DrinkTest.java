package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink")
class DrinkTest {
    @Test
    @DisplayName("a plain espresso costs 300 cents")
    void plainEspresso() {
        assertEquals(300, new Drink("Espresso", 300, false, 0, false, false).priceCents());
    }

    @Test
    @DisplayName("oat milk adds 60 cents")
    void oatMilk() {
        assertEquals(360, new Drink("Espresso", 300, true, 0, false, false).priceCents());
    }

    @Test
    @DisplayName("each pump of syrup adds 50 cents")
    void syrupPumps() {
        assertEquals(400, Menu.doubleVanilla().priceCents());
    }

    @Test
    @DisplayName("the vanilla cloud lists every add-on in order")
    void vanillaCloud() {
        assertEquals("Espresso, oat milk, vanilla syrup, whipped cream", Menu.vanillaCloud().description());
    }

    @Test
    @DisplayName("caramel drizzle adds 50 cents")
    void caramelDrizzle() {
        assertEquals(350, new Drink("Espresso", 300, false, 0, false, true).priceCents());
    }
}
