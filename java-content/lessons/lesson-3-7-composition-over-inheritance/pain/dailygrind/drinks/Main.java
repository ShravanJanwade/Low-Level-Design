package dailygrind.drinks;

import java.util.List;

/** Prints the menu: one class per drink. */
public class Main {
    public static void main(String[] args) {
        List<Drink> menu = List.of(new Latte(), new OatLatte(), new IcedLatte(), new IcedOatLatte(), new Mocha(), new IcedMocha());
        for (Drink drink : menu) {
            System.out.println(drink.label());
        }
    }
}
