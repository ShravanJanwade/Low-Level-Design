package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Menu entries")
class MenuTest {
    @Test
    @DisplayName("an item counts as one and costs its price")
    void itemCountsAsOne() {
        MenuEntry latte = item("Latte", 450);
        assertEquals(1, latte.itemCount());
        assertEquals(450, latte.totalCents());
    }

    @Test
    @DisplayName("a category adds up the items it holds")
    void categoryAddsUpItems() {
        MenuEntry drinks = category("Drinks", List.of(item("Latte", 450), item("Mocha", 480)));
        assertEquals(2, drinks.itemCount());
        assertEquals(930, drinks.totalCents());
    }

    @Test
    @DisplayName("a category can hold other categories")
    void categoriesNest() {
        MenuEntry menu = sampleMenu();
        assertEquals(3, menu.itemCount());
        assertEquals(1_255, menu.totalCents());
    }

    @Test
    @DisplayName("an empty category holds no items and costs nothing")
    void emptyCategory() {
        MenuEntry specials = category("Specials", List.of());
        assertEquals(0, specials.itemCount());
        assertEquals(0, specials.totalCents());
    }

    @Test
    @DisplayName("the outline indents each level by two spaces")
    void outlineIndents() {
        assertEquals(
                List.of("Menu", "  Drinks", "    Latte 450", "    Mocha 480", "  Pastries", "    Croissant 325"),
                sampleMenu().outline());
    }

    private static MenuEntry sampleMenu() {
        MenuEntry drinks = category("Drinks", List.of(item("Latte", 450), item("Mocha", 480)));
        MenuEntry pastries = category("Pastries", List.of(item("Croissant", 325)));
        return category("Menu", List.of(drinks, pastries));
    }

    /** Creates your MenuItem by name, so these tests compile before the class exists. */
    static MenuEntry item(String name, long priceCents) {
        return create("MenuItem", new Class<?>[] {String.class, long.class}, name, priceCents);
    }

    /** Creates your MenuCategory by name, so these tests compile before the class exists. */
    static MenuEntry category(String name, List<MenuEntry> entries) {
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
