package dailygrind.menu;

import java.util.List;

/** Java 21: a sealed menu tree, with each operation written as a switch the compiler checks. */
public class Main {
    sealed interface MenuComponent permits MenuItem, MenuSection {}

    record MenuItem(String name, long priceCents, int calories) implements MenuComponent {}

    record MenuSection(String name, List<MenuComponent> children) implements MenuComponent {}

    static int itemCount(MenuComponent component) {
        return switch (component) {
            case MenuItem item -> 1;
            case MenuSection section -> section.children().stream().mapToInt(Main::itemCount).sum();
        };
    }

    static int calories(MenuComponent component) {
        return switch (component) {
            case MenuItem item -> item.calories();
            case MenuSection section -> section.children().stream().mapToInt(Main::calories).sum();
        };
    }

    public static void main(String[] args) {
        MenuComponent drinks = new MenuSection("Drinks", List.of(new MenuItem("Latte", 450, 190)));
        MenuComponent menu = new MenuSection("Menu", List.of(drinks, new MenuItem("Muffin", 350, 420)));
        System.out.println("items: " + itemCount(menu));
        System.out.println("calories: " + calories(menu));
    }
}
