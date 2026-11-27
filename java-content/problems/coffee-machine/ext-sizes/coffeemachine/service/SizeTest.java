package coffeemachine.service;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.OAT_MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.OatMilk;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Recipe;
import coffeemachine.model.Size;

@DisplayName("Cup sizes")
class SizeTest {
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
    }

    @Test
    @DisplayName("a large drink costs 80 cents more and has half as much again of each liquid")
    void largeDrink() {
        Drink large = machine.drinkFor("Latte", Size.LARGE);

        assertEquals("Large Latte", large.name());
        assertEquals(430, large.priceCents());
        assertEquals(Map.of(COFFEE, 18, WATER, 45, MILK, 225), large.ingredients());
    }

    @Test
    @DisplayName("a regular drink is the recipe as written")
    void regularDrink() {
        Drink regular = machine.drinkFor("Latte");

        assertEquals("Latte", regular.name());
        assertEquals(350, regular.priceCents());
        assertEquals(Map.of(COFFEE, 18, WATER, 30, MILK, 150), regular.ingredients());
    }

    @Test
    @DisplayName("add-ons wrap a sized drink without changing")
    void addOnsOnLarge() {
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 100);
        machine.refill(OAT_MILK, 300);
        machine.refill(CARAMEL, 50);

        Cup cup = machine.brew(new CaramelSyrup(new OatMilk(machine.drinkFor("Latte", Size.LARGE))));

        assertEquals(new Cup("Large Latte + oat milk + caramel", 550), cup);
        assertEquals(75, machine.stockOf(OAT_MILK));
    }
}
