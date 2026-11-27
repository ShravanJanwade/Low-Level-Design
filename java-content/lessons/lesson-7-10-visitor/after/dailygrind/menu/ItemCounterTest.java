package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ItemCounter")
class ItemCounterTest {
    private final MenuComponent menu =
            new MenuSection(
                    "Menu",
                    List.of(
                            new MenuSection("Drinks", List.of(new MenuItem("Latte", 450, 190))),
                            new MenuItem("Muffin", 350, 420)));

    @Test
    @DisplayName("counts the items at every level of the menu")
    void countsItems() {
        assertEquals(2, menu.accept(new ItemCounter()));
    }
}
