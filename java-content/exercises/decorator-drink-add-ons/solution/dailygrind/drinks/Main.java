package dailygrind.drinks;

/** Rings up plain drinks, stacked add-ons and a staff order. */
public class Main {
    public static void main(String[] args) {
        print(new Espresso());
        print(new ExtraShot(new ExtraShot(new Espresso())));
        print(new CaramelDrizzle(new Latte()));
        print(new StaffDiscount(new ExtraShot(new Latte())));
    }

    private static void print(Drink drink) {
        System.out.println(drink.description() + ": " + drink.priceCents() + " cents");
    }
}
