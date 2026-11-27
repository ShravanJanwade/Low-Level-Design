package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Copying a MenuCard")
class MenuCardCopyTest {
    static MenuCard winter() {
        return new MenuCard("Winter menu")
                .addSection(
                        new MenuSection("Drinks")
                                .add(new MenuItem("Latte", 450))
                                .add(new MenuItem("Hot chocolate", 400)))
                .addSection(new MenuSection("Bakery").add(new MenuItem("Croissant", 325)));
    }

    @Test
    @DisplayName("a copy describes exactly the same menu as the original")
    void sameContent() {
        MenuCard original = winter();

        assertEquals(original.describe(), new MenuCard(original).describe());
    }

    @Test
    @DisplayName("a new title on the copy leaves the original's title alone")
    void title() {
        MenuCard original = winter();

        new MenuCard(original).setTitle("Spring menu");

        assertEquals("Winter menu", original.title());
    }

    @Test
    @DisplayName("a section added to the copy stays out of the original")
    void addSection() {
        MenuCard original = winter();

        new MenuCard(original).addSection(new MenuSection("Lunch"));

        assertEquals(2, original.sections().size());
    }

    @Test
    @DisplayName("an item added to a section of the copy stays out of the original")
    void addItem() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);

        copy.section("Bakery").add(new MenuItem("Lemon tart", 375));

        assertEquals("Bakery: Croissant 325", original.section("Bakery").describe());
    }

    @Test
    @DisplayName("a price changed in the copy stays the same in the original")
    void changePrice() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);

        copy.section("Drinks").item("Latte").setPriceCents(475);

        assertEquals(450, original.section("Drinks").item("Latte").priceCents());
    }
}
