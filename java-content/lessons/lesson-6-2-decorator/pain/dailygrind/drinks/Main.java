package dailygrind.drinks;

/** Rings up two drinks whose add-ons are constructor flags. */
public class Main {
    public static void main(String[] args) {
        Drink usual = new Drink("Espresso", 300, true, 1, true);
        System.out.println(usual.description() + ": " + usual.priceCents() + " cents");

        Drink sweet = new Drink("Espresso", 300, false, 2, false);
        System.out.println(sweet.description() + ": " + sweet.priceCents() + " cents");
    }
}
