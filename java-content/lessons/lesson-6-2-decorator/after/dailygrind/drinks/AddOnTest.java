package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Add-ons")
class AddOnTest {
    @Test
    @DisplayName("a plain espresso costs 300 cents")
    void plainEspresso() {
        assertEquals(300, new Espresso().priceCents());
    }

    @Test
    @DisplayName("oat milk adds 60 cents")
    void oatMilk() {
        assertEquals(360, new OatMilk(new Espresso()).priceCents());
    }

    @Test
    @DisplayName("two pumps of syrup are two layers of 50 cents")
    void syrupPumps() {
        assertEquals(400, Menu.doubleVanilla().priceCents());
    }

    @Test
    @DisplayName("the vanilla cloud lists every add-on in order")
    void vanillaCloud() {
        assertEquals("Espresso, oat milk, vanilla syrup, whipped cream", Menu.vanillaCloud().description());
    }

    @Test
    @DisplayName("an add-on needs a drink to wrap")
    void rejectsMissingDrink() {
        assertThrows(NullPointerException.class, () -> new WhippedCream(null));
    }
}
