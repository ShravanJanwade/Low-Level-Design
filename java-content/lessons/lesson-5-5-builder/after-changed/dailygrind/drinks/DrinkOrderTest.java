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
        DrinkOrder flatWhite = DrinkOrder.builder("Flat white").build();
        assertEquals("Flat white: medium, whole milk, 1 shot", flatWhite.label());
    }

    @Test
    @DisplayName("lists the syrup and the extras")
    void syrupAndExtras() {
        DrinkOrder mocha =
                DrinkOrder.builder("Mocha")
                        .size(Size.LARGE)
                        .milk(Milk.OAT)
                        .shots(2)
                        .syrup("chocolate")
                        .extraHot()
                        .build();
        assertEquals("Mocha: large, oat milk, 2 shots, chocolate, extra hot", mocha.label());
    }

    @Test
    @DisplayName("rejects more shots than the cup holds")
    void tooManyShots() {
        DrinkOrder.Builder cortado = DrinkOrder.builder("Cortado").size(Size.SMALL).shots(3);
        assertThrows(IllegalStateException.class, cortado::build);
    }

    @Test
    @DisplayName("the house latte comes large with oat milk and vanilla")
    void houseLatte() {
        assertEquals(
                "Latte: large, oat milk, 2 shots, vanilla", HouseDrinks.vanillaOatLatte().label());
    }

    @Test
    @DisplayName("lists two syrups in the order they were added")
    void twoSyrups() {
        DrinkOrder latte = DrinkOrder.builder("Latte").syrup("vanilla").syrup("caramel").build();
        assertEquals("Latte: medium, whole milk, 1 shot, vanilla, caramel", latte.label());
    }
}
