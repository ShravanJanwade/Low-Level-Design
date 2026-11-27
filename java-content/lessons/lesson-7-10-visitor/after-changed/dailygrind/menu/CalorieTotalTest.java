package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CalorieTotal")
class CalorieTotalTest {
    private final MenuComponent menu =
            new MenuSection(
                    "Menu",
                    List.of(
                            new MenuSection("Drinks", List.of(new MenuItem("Latte", 450, 190))),
                            new MenuItem("Muffin", 350, 420)));

    @Test
    @DisplayName("adds up the calories at every level of the menu")
    void totalsCalories() {
        assertEquals(610, menu.accept(new CalorieTotal()));
    }
}
