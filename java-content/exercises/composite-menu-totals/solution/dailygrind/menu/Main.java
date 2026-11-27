package dailygrind.menu;

import java.util.List;

/** Builds a two-level menu and prints its outline and totals. */
public class Main {
    public static void main(String[] args) {
        MenuEntry drinks = new MenuCategory("Drinks", List.of(new MenuItem("Latte", 450), new MenuItem("Mocha", 480)));
        MenuEntry pastries = new MenuCategory("Pastries", List.of(new MenuItem("Croissant", 325)));
        MenuEntry menu = new MenuCategory("Menu", List.of(drinks, pastries));

        menu.outline().forEach(System.out::println);
        System.out.println(menu.itemCount() + " items, " + menu.totalCents() + " cents for one of each");
    }
}
