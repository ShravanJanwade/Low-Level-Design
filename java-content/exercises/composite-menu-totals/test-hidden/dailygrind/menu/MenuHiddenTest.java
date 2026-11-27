package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Menu entries, hidden cases")
class MenuHiddenTest {
    @Test
    @DisplayName("categories nest to any depth")
    void deepNesting() {
        MenuEntry deep = category("Level 1", List.of(category("Level 2", List.of(category("Level 3",
                List.of(category("Level 4", List.of(item("Espresso", 300), item("Ristretto", 320)))))))));
        assertEquals(2, deep.itemCount());
        assertEquals(620, deep.totalCents());
        assertEquals("        Espresso 300", deep.outline().get(4));
    }

    @Test
    @DisplayName("a category keeps its own copy of the entries it was given")
    void defensiveCopy() {
        List<MenuEntry> entries = new ArrayList<>(List.of(item("Latte", 450)));
        MenuEntry drinks = category("Drinks", entries);
        entries.add(item("Mocha", 480));
        assertEquals(1, drinks.itemCount());
    }

    @Test
    @DisplayName("an item's outline is its name and its price")
    void itemOutline() {
        assertEquals(List.of("Latte 450"), item("Latte", 450).outline());
    }

    @Test
    @DisplayName("the same item can sit in two categories and counts in each")
    void sharedItem() {
        MenuEntry latte = item("Latte", 450);
        MenuEntry menu = category("Menu", List.of(category("Hot", List.of(latte)), category("Popular", List.of(latte))));
        assertEquals(2, menu.itemCount());
        assertEquals(900, menu.totalCents());
    }

    @Test
    @DisplayName("an item rejects a negative price")
    void rejectsNegativePrice() {
        assertThrows(IllegalArgumentException.class, () -> item("Latte", -1));
    }

    @Test
    @DisplayName("a category rejects a missing name or entry list")
    void rejectsMissingParts() {
        assertThrows(NullPointerException.class, () -> category(null, List.of()));
        assertThrows(NullPointerException.class, () -> category("Drinks", null));
    }

    /** Creates your MenuItem by name, so these tests compile before the class exists. */
    private static MenuEntry item(String name, long priceCents) {
        return create("MenuItem", new Class<?>[] {String.class, long.class}, name, priceCents);
    }

    /** Creates your MenuCategory by name, so these tests compile before the class exists. */
    private static MenuEntry category(String name, List<MenuEntry> entries) {
        return create("MenuCategory", new Class<?>[] {String.class, List.class}, name, entries);
    }

    private static MenuEntry create(String className, Class<?>[] parameterTypes, Object... args) {
        try {
            Object entry = Class.forName("dailygrind.menu." + className)
                    .getConstructor(parameterTypes)
                    .newInstance(args);
            if (entry instanceof MenuEntry menuEntry) {
                return menuEntry;
            }
            return fail(className + " must implement MenuEntry");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + className + " in the dailygrind.menu package");
        } catch (NoSuchMethodException e) {
            return fail(className.equals("MenuItem")
                    ? "MenuItem needs a public constructor (String name, long priceCents)"
                    : "MenuCategory needs a public constructor (String name, List<MenuEntry> entries)");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException problem) {
                throw problem;
            }
            return fail(className + "'s constructor failed", e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail(className + " could not be created: " + e);
        }
    }
}
