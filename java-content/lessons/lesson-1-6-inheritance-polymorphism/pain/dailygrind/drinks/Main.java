package dailygrind.drinks;

import java.util.List;

/** Prints the barista screen for today's three kinds of drink. */
public class Main {
    public static void main(String[] args) {
        for (String kind : List.of("espresso", "latte", "tea")) {
            Drink drink = new Drink(kind);
            System.out.println(kind + " (" + drink.priceCents() + "): " + drink.steps());
        }
    }
}
