package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Recipes")
class RecipeTest {
    @Test
    @DisplayName("a seasonal special adds its extra ingredient")
    void specialAddsExtra() {
        Recipe latte = new Recipe("Latte", new ArrayList<>(List.of("espresso", "steamed milk")));
        Recipe pumpkin = new SeasonalMenu().special("Pumpkin latte", latte, "pumpkin syrup");
        assertEquals(List.of("espresso", "steamed milk", "pumpkin syrup"), pumpkin.ingredients());
    }

    @Test
    @DisplayName("a seasonal special leaves its base recipe unchanged")
    void specialLeavesBaseAlone() {
        Recipe latte = new Recipe("Latte", new ArrayList<>(List.of("espresso", "steamed milk")));
        new SeasonalMenu().special("Pumpkin latte", latte, "pumpkin syrup");
        assertEquals(List.of("espresso", "steamed milk"), latte.ingredients());
    }

    @Test
    @DisplayName("the editor adds an ingredient to a recipe")
    void editorAddsIngredient() {
        Recipe mocha = new Recipe("Mocha", new ArrayList<>(List.of("espresso", "chocolate")));
        new RecipeEditor().addIngredient(mocha, "whipped cream");
        assertEquals(List.of("espresso", "chocolate", "whipped cream"), mocha.ingredients());
    }
}
