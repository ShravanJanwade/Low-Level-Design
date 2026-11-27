package dailygrind.drinks;

import java.util.List;

/** Prints the menu board: every drink's price and caffeine, through two visitors. */
public class Main {
    public static void main(String[] args) {
        for (Drink drink : List.of(new Latte(), new Tea())) {
            long cents = drink.accept(new PriceVisitor());
            int caffeine = drink.accept(new CaffeineVisitor());
            String name = drink.getClass().getSimpleName();
            System.out.println(name + ": " + cents + " cents, " + caffeine + " mg");
        }
    }
}
