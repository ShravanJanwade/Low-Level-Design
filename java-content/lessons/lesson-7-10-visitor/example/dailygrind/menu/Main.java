package dailygrind.menu;

import java.util.List;

/** Runs two operations, a board and a count, over the same menu tree. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450, 190);
        MenuItem tea = new MenuItem("Tea", 300, 0);
        MenuItem muffin = new MenuItem("Muffin", 350, 420);
        MenuSection drinks = new MenuSection("Drinks", List.of(latte, tea));
        MenuSection food = new MenuSection("Food", List.of(muffin));
        MenuComponent menu = new MenuSection("Menu", List.of(drinks, food));

        System.out.println(menu.accept(new MenuBoard()));
        System.out.println("items: " + menu.accept(new ItemCounter()));
    }
}
