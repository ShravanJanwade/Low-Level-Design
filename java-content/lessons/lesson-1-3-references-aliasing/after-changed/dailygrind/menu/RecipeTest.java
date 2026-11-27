package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Recipes")
class RecipeTest {
    private static final List<String> SIX_INGREDIENTS =
            List.of("espresso", "chocolate", "steamed milk", "whipped cream", "cocoa", "cinnamon");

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

    @Test
    @DisplayName("the editor refuses a seventh ingredient")
    void editorRefusesSeventh() {
        Recipe full = new Recipe("Loaded mocha", new ArrayList<>(SIX_INGREDIENTS));
        assertThrows(IllegalStateException.class, () -> new RecipeEditor().addIngredient(full, "nutmeg"));
    }

    @Test
    @DisplayName("a special cannot start from a recipe that is already full")
    void specialRefusesFullBase() {
        Recipe full = new Recipe("Loaded mocha", new ArrayList<>(SIX_INGREDIENTS));
        assertThrows(
                IllegalStateException.class,
                () -> new SeasonalMenu().special("Spiced mocha", full, "nutmeg"));
    }
}
