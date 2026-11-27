package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Menus")
class MenuTest {
    @Test
    @DisplayName("the drinks menu finds its cheapest drink")
    void cheapestDrink() {
        DrinkMenu drinks = new DrinkMenu();
        drinks.add(new Drink("Latte", 450));
        drinks.add(new Drink("Espresso", 300));
        assertEquals(Optional.of(new Drink("Espresso", 300)), drinks.cheapest());
    }

    @Test
    @DisplayName("the pastries menu finds its cheapest pastry")
    void cheapestPastry() {
        PastryMenu pastries = new PastryMenu();
        pastries.add(new Pastry("Croissant", 250));
        assertEquals(Optional.of(new Pastry("Croissant", 250)), pastries.cheapest());
    }

    @Test
    @DisplayName("each menu lists the items at or below a price")
    void atMost() {
        DrinkMenu drinks = new DrinkMenu();
        drinks.add(new Drink("Latte", 450));
        drinks.add(new Drink("Espresso", 300));
        PastryMenu pastries = new PastryMenu();
        pastries.add(new Pastry("Croissant", 250));
        assertEquals(List.of(new Drink("Espresso", 300)), drinks.atMost(400));
        assertEquals(List.of(new Pastry("Croissant", 250)), pastries.atMost(400));
    }
}
