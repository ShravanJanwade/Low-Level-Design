package dailygrind.menu;

/** Asks both menus for their cheapest item before the pastries arrive. */
public class Main {
    public static void main(String[] args) {
        DrinkMenu drinks = new DrinkMenu();
        drinks.add(new Drink("Latte", 450));
        drinks.add(new Drink("Espresso", 300));
        PastryMenu pastries = new PastryMenu();

        System.out.println(drinks.cheapest().map(Drink::name).orElse("none"));
        System.out.println(pastries.cheapest()); // the copy returns null
    }
}
