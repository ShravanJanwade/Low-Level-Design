package coffeemachine.service;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.OAT_MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.ExtraShot;
import coffeemachine.addon.OatMilk;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Recipe;

@DisplayName("Priced add-ons, part 2")
class AddOnTest {
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
    }

    @Test
    @DisplayName("a plain drink has its recipe's name, price and ingredients")
    void plainDrink() {
        Drink latte = machine.drinkFor("Latte");

        assertEquals("Latte", latte.name());
        assertEquals(350, latte.priceCents());
        assertEquals(Map.of(COFFEE, 18, WATER, 30, MILK, 150), latte.ingredients());
    }

    @Test
    @DisplayName("an extra shot adds 60 cents and 9 g of coffee")
    void extraShot() {
        Drink drink = new ExtraShot(machine.drinkFor("Latte"));

        assertEquals("Latte + extra shot", drink.name());
        assertEquals(410, drink.priceCents());
        assertEquals(Map.of(COFFEE, 27, WATER, 30, MILK, 150), drink.ingredients());
    }

    @Test
    @DisplayName("add-ons stack, and each one adds its own price")
    void addOnsStack() {
        Drink drink = new CaramelSyrup(new ExtraShot(machine.drinkFor("Latte")));

        assertEquals("Latte + extra shot + caramel", drink.name());
        assertEquals(460, drink.priceCents());
        assertEquals(Map.of(COFFEE, 27, WATER, 30, MILK, 150, CARAMEL, 15), drink.ingredients());
    }

    @Test
    @DisplayName("oat milk takes the place of the milk, the same amount, for 70 cents")
    void oatMilk() {
        Drink drink = new OatMilk(machine.drinkFor("Latte"));

        assertEquals("Latte + oat milk", drink.name());
        assertEquals(420, drink.priceCents());
        assertEquals(Map.of(COFFEE, 18, WATER, 30, OAT_MILK, 150), drink.ingredients());
    }

    @Test
    @DisplayName("brewing a drink with add-ons takes the add-ons' ingredients too")
    void brewTakesAddOns() {
        stockUp();

        Cup cup = machine.brew(new CaramelSyrup(new ExtraShot(machine.drinkFor("Latte"))));

        assertEquals(new Cup("Latte + extra shot + caramel", 460), cup);
        assertEquals(73, machine.stockOf(COFFEE));
        assertEquals(35, machine.stockOf(CARAMEL));
        assertEquals(50, machine.stockOf(MILK));
    }

    @Test
    @DisplayName("an add-on the stock cannot cover is refused, and nothing is taken")
    void addOnNotCovered() {
        stockUp();
        Drink drink = new OatMilk(machine.drinkFor("Latte"));

        assertThrows(NotEnoughIngredientsException.class, () -> machine.brew(drink));

        assertEquals(100, machine.stockOf(COFFEE));
        assertEquals(200, machine.stockOf(MILK));
    }

    private void stockUp() {
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 100);
        machine.refill(MILK, 200);
        machine.refill(CARAMEL, 50);
    }
}
