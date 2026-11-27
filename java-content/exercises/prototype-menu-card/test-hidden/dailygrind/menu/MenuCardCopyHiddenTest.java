package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Copying a MenuCard, hidden cases")
class MenuCardCopyHiddenTest {
    private static MenuCard winter() {
        return new MenuCard("Winter menu")
                .addSection(
                        new MenuSection("Drinks")
                                .add(new MenuItem("Latte", 450))
                                .add(new MenuItem("Hot chocolate", 400)))
                .addSection(new MenuSection("Bakery").add(new MenuItem("Croissant", 325)));
    }

    @Test
    @DisplayName("the copy's sections and items are new objects, not shared ones")
    void newObjectsAtEveryLevel() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);

        MenuSection originalDrinks = original.section("Drinks");
        MenuSection copiedDrinks = copy.section("Drinks");
        assertNotSame(originalDrinks, copiedDrinks);
        assertNotSame(originalDrinks.item("Latte"), copiedDrinks.item("Latte"));
    }

    @Test
    @DisplayName("changing the original after copying leaves the copy alone")
    void originalChangesLater() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);

        original.section("Drinks").item("Hot chocolate").setPriceCents(425);
        original.section("Bakery").add(new MenuItem("Scone", 300));

        assertEquals(400, copy.section("Drinks").item("Hot chocolate").priceCents());
        assertEquals(1, copy.section("Bakery").items().size());
    }

    @Test
    @DisplayName("renaming a section in the copy leaves the original's section name alone")
    void renameSection() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);

        copy.section("Bakery").rename("Pastries");

        assertEquals("Bakery", original.sections().get(1).name());
    }

    @Test
    @DisplayName("a copy of a copy is independent of both")
    void copyOfACopy() {
        MenuCard original = winter();
        MenuCard copy = new MenuCard(original);
        MenuCard copyOfCopy = new MenuCard(copy);

        copyOfCopy.section("Drinks").item("Latte").setPriceCents(500);

        assertEquals(450, copy.section("Drinks").item("Latte").priceCents());
        assertEquals(450, original.section("Drinks").item("Latte").priceCents());
    }

    @Test
    @DisplayName("an empty menu card copies to an empty one")
    void emptyCard() {
        MenuCard copy = new MenuCard(new MenuCard("Pop-up menu"));

        assertEquals("Pop-up menu", copy.title());
        assertTrue(copy.sections().isEmpty());
    }

    @Test
    @DisplayName("a copied section has the same items and its own list")
    void sectionCopy() {
        MenuSection drinks = new MenuSection("Drinks").add(new MenuItem("Latte", 450));
        MenuSection copy = new MenuSection(drinks);

        copy.add(new MenuItem("Mocha", 475));

        assertEquals("Drinks: Latte 450", drinks.describe());
        assertEquals("Drinks: Latte 450, Mocha 475", copy.describe());
    }

    @Test
    @DisplayName("a copied item keeps its name and price, and its own price from then on")
    void itemCopy() {
        MenuItem latte = new MenuItem("Latte", 450);
        MenuItem copy = new MenuItem(latte);

        copy.setPriceCents(475);

        assertEquals("Latte", copy.name());
        assertEquals(450, latte.priceCents());
    }
}
