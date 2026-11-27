package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PriceTotal and AllergenReport")
class MenuVisitorsTest {
    private static final MenuItem LATTE = new MenuItem("Latte", 450, Set.of(Allergen.DAIRY));
    private static final MenuItem TEA = new MenuItem("Tea", 300, Set.of());
    private static final MenuItem COOKIE = new MenuItem("Cookie", 250, Set.of(Allergen.NUTS, Allergen.GLUTEN));

    private static MenuComponent nestedMenu() {
        MenuSection drinks = new MenuSection("Drinks", List.of(LATTE, TEA));
        MenuSection baked = new MenuSection("Baked", List.of(COOKIE));
        MenuSection food = new MenuSection("Food", List.of(baked));
        return new MenuSection("Menu", List.of(drinks, food));
    }

    @Test
    @DisplayName("a single item totals its own price")
    void singleItemPrice() {
        assertEquals(450L, LATTE.accept(new PriceTotal()));
    }

    @Test
    @DisplayName("a nested menu totals the items at every level")
    void nestedPrice() {
        assertEquals(1_000L, nestedMenu().accept(new PriceTotal()));
    }

    @Test
    @DisplayName("an empty section totals 0 cents")
    void emptySectionPrice() {
        assertEquals(0L, new MenuSection("Specials", List.of()).accept(new PriceTotal()));
    }

    @Test
    @DisplayName("the allergen report collects allergens from every level, each once")
    void nestedAllergens() {
        assertEquals(EnumSet.of(Allergen.DAIRY, Allergen.GLUTEN, Allergen.NUTS), nestedMenu().accept(new AllergenReport()));
    }

    @Test
    @DisplayName("an item with no allergens reports none")
    void noAllergens() {
        assertEquals(Set.of(), TEA.accept(new AllergenReport()));
    }
}
