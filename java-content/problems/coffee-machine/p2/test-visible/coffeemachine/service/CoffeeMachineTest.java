package coffeemachine.service;

import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.exception.UnknownRecipeException;
import coffeemachine.model.Cup;
import coffeemachine.model.Recipe;

@DisplayName("CoffeeMachine, part 1")
class CoffeeMachineTest {
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.addRecipe(Recipe.builder("Espresso").priceCents(250).add(COFFEE, 18).add(WATER, 30).build());
    }

    @Test
    @DisplayName("a recipe built with the builder keeps its name, price and ingredients")
    void recipeBuilder() {
        Recipe latte = Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(MILK, 150).build();

        assertEquals("Latte", latte.name());
        assertEquals(350, latte.priceCents());
        assertEquals(Map.of(COFFEE, 18, MILK, 150), latte.ingredients());
    }

    @Test
    @DisplayName("brewing takes the recipe's ingredients from the stock")
    void brewTakesStock() {
        stockUp(100, 100, 300);

        machine.brew("Latte");

        assertEquals(82, machine.stockOf(COFFEE));
        assertEquals(70, machine.stockOf(WATER));
        assertEquals(150, machine.stockOf(MILK));
    }

    @Test
    @DisplayName("brewing hands over a cup with the drink's name and price")
    void cup() {
        stockUp(100, 100, 300);

        assertEquals(new Cup("Latte", 350), machine.brew("Latte"));
    }

    @Test
    @DisplayName("a drink the stock cannot cover is refused, and nothing is taken")
    void notEnough() {
        stockUp(100, 100, 100);

        assertThrows(NotEnoughIngredientsException.class, () -> machine.brew("Latte"));

        assertEquals(100, machine.stockOf(COFFEE));
        assertEquals(100, machine.stockOf(MILK));
    }

    @Test
    @DisplayName("a drink with no recipe is refused")
    void unknownRecipe() {
        assertThrows(UnknownRecipeException.class, () -> machine.brew("Flat white"));
    }

    @Test
    @DisplayName("the menu lists recipe names in alphabetical order")
    void menu() {
        assertEquals(List.of("Espresso", "Latte"), machine.menu());
    }

    private void stockUp(int coffee, int water, int milk) {
        machine.refill(COFFEE, coffee);
        machine.refill(WATER, water);
        machine.refill(MILK, milk);
    }
}
