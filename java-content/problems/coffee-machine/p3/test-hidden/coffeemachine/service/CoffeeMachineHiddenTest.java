package coffeemachine.service;

import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Recipe;

@DisplayName("CoffeeMachine, part 1, hidden cases")
class CoffeeMachineHiddenTest {
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
    }

    @Test
    @DisplayName("a recipe needs a price and at least one ingredient")
    void incompleteRecipe() {
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder("Air").priceCents(100).build());
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder("Free").add(WATER, 30).build());
    }

    @Test
    @DisplayName("a recipe cannot list an ingredient twice")
    void repeatedIngredient() {
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder("Double").add(MILK, 10).add(MILK, 20));
    }

    @Test
    @DisplayName("amounts must be at least 1, and prices cannot be negative")
    void badNumbers() {
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder("Thin").add(MILK, 0));
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder("Cheap").priceCents(-1));
    }

    @Test
    @DisplayName("a blank recipe name is refused")
    void blankName() {
        assertThrows(IllegalArgumentException.class, () -> Recipe.builder(" "));
    }

    @Test
    @DisplayName("nobody can change a recipe's ingredients from outside")
    void readOnlyIngredients() {
        Map<?, ?> ingredients = Recipe.builder("Latte").priceCents(350).add(MILK, 150).build().ingredients();

        assertThrows(UnsupportedOperationException.class, ingredients::clear);
    }

    @Test
    @DisplayName("two recipes cannot share a name")
    void duplicateRecipe() {
        assertThrows(IllegalArgumentException.class,
                () -> machine.addRecipe(Recipe.builder("Latte").priceCents(1).add(MILK, 1).build()));
    }

    @Test
    @DisplayName("the stock starts empty, and refills add up")
    void refillsAddUp() {
        assertEquals(0, machine.stockOf(MILK));

        machine.refill(MILK, 100);
        machine.refill(MILK, 50);

        assertEquals(150, machine.stockOf(MILK));
    }

    @Test
    @DisplayName("a refill must be at least 1")
    void badRefill() {
        assertThrows(IllegalArgumentException.class, () -> machine.refill(MILK, 0));
    }

    @Test
    @DisplayName("canBrew says whether the stock covers a recipe")
    void canBrew() {
        machine.refill(COFFEE, 18);
        machine.refill(WATER, 30);
        assertFalse(machine.canBrew("Latte"));

        machine.refill(MILK, 150);

        assertTrue(machine.canBrew("Latte"));
    }

    @Test
    @DisplayName("the refusal says exactly how much of each ingredient is missing")
    void shortfall() {
        machine.refill(COFFEE, 18);
        machine.refill(MILK, 100);

        NotEnoughIngredientsException refused = assertThrows(NotEnoughIngredientsException.class, () -> machine.brew("Latte"));

        assertEquals(Map.of(WATER, 30, MILK, 50), refused.shortfall());
    }

    @Test
    @DisplayName("brewing the last of an ingredient leaves exactly zero")
    void exactStock() {
        machine.refill(COFFEE, 18);
        machine.refill(WATER, 30);
        machine.refill(MILK, 150);

        machine.brew("Latte");

        assertEquals(0, machine.stockOf(MILK));
        assertFalse(machine.canBrew("Latte"));
    }
}
