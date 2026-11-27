package dailygrind.menu;

import java.util.List;
import java.util.Set;

/** Runs three visitors over the same menu: a count, a price total and an allergen report. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450, Set.of(Allergen.DAIRY));
        MenuItem tea = new MenuItem("Tea", 300, Set.of());
        MenuItem muffin = new MenuItem("Muffin", 350, Set.of(Allergen.GLUTEN, Allergen.DAIRY));
        MenuSection drinks = new MenuSection("Drinks", List.of(latte, tea));
        MenuComponent menu = new MenuSection("Menu", List.of(drinks, muffin));

        System.out.println("items: " + menu.accept(new ItemCounter()));
        System.out.println("total cents: " + menu.accept(new PriceTotal()));
        System.out.println("allergens: " + menu.accept(new AllergenReport()));
    }
}
