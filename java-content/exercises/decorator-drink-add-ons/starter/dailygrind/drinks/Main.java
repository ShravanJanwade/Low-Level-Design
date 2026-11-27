package dailygrind.drinks;

/** Rings up the plain drinks. Ring up drinks with your add-ons here once they exist. */
public class Main {
    public static void main(String[] args) {
        print(new Espresso());
        print(new Latte());
    }

    private static void print(Drink drink) {
        System.out.println(drink.description() + ": " + drink.priceCents() + " cents");
    }
}
