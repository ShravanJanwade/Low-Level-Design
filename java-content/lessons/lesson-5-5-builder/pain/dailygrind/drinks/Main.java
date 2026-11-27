package dailygrind.drinks;

/** Rings up three drinks with the telescoping constructors. */
public class Main {
    public static void main(String[] args) {
        System.out.println(new DrinkOrder("Flat white", Size.SMALL).label());
        System.out.println(new DrinkOrder("Latte", Size.LARGE, Milk.OAT, 2, "vanilla").label());

        // The customer asked for an extra-hot mocha.
        DrinkOrder mocha = new DrinkOrder("Mocha", Size.LARGE, Milk.OAT, 2, null, false, true);
        System.out.println(mocha.label());
    }
}
