package coffeemachine.service;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.OAT_MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.ExtraShot;
import coffeemachine.addon.OatMilk;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.exception.UnknownRecipeException;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Recipe;

@DisplayName("Priced add-ons, part 2, hidden cases")
class AddOnHiddenTest {
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Espresso").priceCents(250).add(COFFEE, 18).add(WATER, 30).build());
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
    }

    @Test
    @DisplayName("oat milk on a drink with no milk is refused")
    void oatMilkNeedsMilk() {
        Drink espresso = machine.drinkFor("Espresso");

        assertThrows(IllegalArgumentException.class, () -> new OatMilk(espresso));
    }

    @Test
    @DisplayName("wrapping a drink never changes the drink inside")
    void innerDrinkUnchanged() {
        Drink latte = machine.drinkFor("Latte");

        new OatMilk(new ExtraShot(latte)).ingredients();

        assertEquals(350, latte.priceCents());
        assertEquals(Map.of(COFFEE, 18, WATER, 30, MILK, 150), latte.ingredients());
    }

    @Test
    @DisplayName("the same add-on twice counts twice")
    void doubleShot() {
        Drink drink = new ExtraShot(new ExtraShot(machine.drinkFor("Espresso")));

        assertEquals("Espresso + extra shot + extra shot", drink.name());
        assertEquals(370, drink.priceCents());
        assertEquals(Map.of(COFFEE, 36, WATER, 30), drink.ingredients());
    }

    @Test
    @DisplayName("oat milk after an extra shot keeps the extra coffee")
    void oatMilkAfterShot() {
        Drink drink = new OatMilk(new ExtraShot(machine.drinkFor("Latte")));

        assertEquals(Map.of(COFFEE, 27, WATER, 30, OAT_MILK, 150), drink.ingredients());
        assertEquals(480, drink.priceCents());
    }

    @Test
    @DisplayName("the order of add-ons changes the name but not the price or the ingredients")
    void orderOfAddOns() {
        Drink shotFirst = new CaramelSyrup(new ExtraShot(machine.drinkFor("Latte")));
        Drink caramelFirst = new ExtraShot(new CaramelSyrup(machine.drinkFor("Latte")));

        assertNotEquals(shotFirst.name(), caramelFirst.name());
        assertEquals(shotFirst.priceCents(), caramelFirst.priceCents());
        assertEquals(shotFirst.ingredients(), caramelFirst.ingredients());
    }

    @Test
    @DisplayName("nobody can change an add-on drink's ingredients from outside")
    void readOnlyIngredients() {
        Map<?, ?> ingredients = new ExtraShot(machine.drinkFor("Latte")).ingredients();

        assertThrows(UnsupportedOperationException.class, ingredients::clear);
    }

    @Test
    @DisplayName("an add-on needs a drink to wrap")
    void nullDrink() {
        assertThrows(NullPointerException.class, () -> new ExtraShot(null));
        assertThrows(NullPointerException.class, () -> new CaramelSyrup(null));
        assertThrows(NullPointerException.class, () -> new OatMilk(null));
    }

    @Test
    @DisplayName("the refusal names the whole drink and only what is missing")
    void refusalForAddOn() {
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 100);
        machine.refill(MILK, 200);

        NotEnoughIngredientsException refused = assertThrows(NotEnoughIngredientsException.class,
                () -> machine.brew(new CaramelSyrup(machine.drinkFor("Latte"))));

        assertEquals(Map.of(CARAMEL, 15), refused.shortfall());
        assertTrue(refused.getMessage().contains("Latte + caramel"), refused.getMessage());
    }

    @Test
    @DisplayName("brewing by name still makes the plain drink")
    void brewByName() {
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 100);

        assertEquals(new Cup("Espresso", 250), machine.brew("Espresso"));
        assertEquals(82, machine.stockOf(COFFEE));
    }

    @Test
    @DisplayName("an unknown recipe has no plain drink")
    void unknownDrink() {
        assertThrows(UnknownRecipeException.class, () -> machine.drinkFor("Flat white"));
    }
}
