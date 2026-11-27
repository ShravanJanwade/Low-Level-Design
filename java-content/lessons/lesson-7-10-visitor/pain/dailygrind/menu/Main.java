package dailygrind.menu;

import java.util.List;

/** Prints the board and the item count, each written into every menu class. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450, 190);
        MenuItem tea = new MenuItem("Tea", 300, 0);
        MenuSection drinks = new MenuSection("Drinks", List.of(latte, tea));
        MenuComponent menu = new MenuSection("Menu", List.of(drinks, new MenuItem("Muffin", 350, 420)));

        System.out.println(menu.board());
        System.out.println("items: " + menu.itemCount());
    }
}
