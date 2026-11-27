package dailygrind.drinks;

import java.util.List;

/** The barista screen loops over Drink references; each object brings its own steps. */
public class Main {
    public static void main(String[] args) {
        List<Drink> order =
                List.of(new Espresso(), new Latte(), new IcedLatte(), new Drink("Bottled water", 200));
        for (Drink drink : order) {
            System.out.println(drink.name() + " (" + drink.priceCents() + "): " + drink.steps());
        }
        Drink latte = new Latte();
        System.out.println("Two lattes: " + latte.priceCents(2));
    }
}
