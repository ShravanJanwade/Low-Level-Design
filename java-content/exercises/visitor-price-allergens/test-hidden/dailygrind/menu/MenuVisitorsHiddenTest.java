package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PriceTotal and AllergenReport, more cases")
class MenuVisitorsHiddenTest {
    @Test
    @DisplayName("allergens come out in the order the Allergen enum declares them")
    void allergensInEnumOrder() {
        MenuItem bar = new MenuItem("Nut bar", 300, Set.of(Allergen.SOY, Allergen.NUTS, Allergen.DAIRY));
        List<Allergen> report = new ArrayList<>(bar.accept(new AllergenReport()));
        assertEquals(List.of(Allergen.DAIRY, Allergen.NUTS, Allergen.SOY), report);
    }

    @Test
    @DisplayName("sections nested four deep still total every item")
    void deepNesting() {
        MenuComponent menu = new MenuItem("Espresso", 275, Set.of());
        for (int level = 0; level < 4; level++) {
            menu = new MenuSection("Level " + level, List.of(menu, new MenuItem("Tea", 300, Set.of())));
        }
        assertEquals(1_475L, menu.accept(new PriceTotal()));
    }

    @Test
    @DisplayName("one visitor object can visit two menus in a row with the same answers")
    void visitorsAreReusable() {
        PriceTotal total = new PriceTotal();
        MenuComponent menu = new MenuSection("Menu", List.of(new MenuItem("Latte", 450, Set.of())));
        assertEquals(450L, menu.accept(total));
        assertEquals(450L, menu.accept(total));
    }
}
