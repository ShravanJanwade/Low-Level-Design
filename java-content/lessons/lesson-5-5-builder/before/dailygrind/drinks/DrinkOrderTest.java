package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("DrinkOrder")
class DrinkOrderTest {
    @Test
    @DisplayName("fills in the defaults: medium, whole milk and one shot")
    void defaults() {
        assertEquals("Flat white: medium, whole milk, 1 shot", new DrinkOrder("Flat white").label());
    }

    @Test
    @DisplayName("lists the syrup and the extras")
    void syrupAndExtras() {
        DrinkOrder mocha = new DrinkOrder("Mocha", Size.LARGE, Milk.OAT, 2, "chocolate", true, false);
        assertEquals("Mocha: large, oat milk, 2 shots, chocolate, extra hot", mocha.label());
    }

    @Test
    @DisplayName("rejects more shots than the cup holds")
    void tooManyShots() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DrinkOrder("Cortado", Size.SMALL, Milk.WHOLE, 3));
    }

    @Test
    @DisplayName("the house latte comes large with oat milk and vanilla")
    void houseLatte() {
        assertEquals(
                "Latte: large, oat milk, 2 shots, vanilla", HouseDrinks.vanillaOatLatte().label());
    }
}
