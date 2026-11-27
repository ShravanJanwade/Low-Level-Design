package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;

/** Builds two typed menus, combines them, and shows they share one class at run time. */
public class Main {
    public static void main(String[] args) {
        Menu<Drink> drinks = new Menu<>();
        drinks.add(new Drink("Latte", 450));
        drinks.add(new Drink("Espresso", 300));
        // drinks.add(new Pastry("Croissant", 250)); is a compile error

        Menu<Pastry> pastries = new Menu<>();
        pastries.add(new Pastry("Croissant", 250));

        Menu<MenuItem> everything = new Menu<>();
        everything.addAll(drinks.items());
        everything.addAll(pastries.items());

        List<MenuItem> board = new ArrayList<>();
        drinks.copyTo(board);

        Drink cheapestDrink = drinks.cheapest().orElseThrow();
        System.out.println("Cheapest drink: " + cheapestDrink.name());
        System.out.println("Cheapest overall: " + everything.cheapest().orElseThrow().name());
        System.out.println("On the board: " + board.size());
        System.out.println("Same class at run time: " + (drinks.getClass() == pastries.getClass()));
    }
}
