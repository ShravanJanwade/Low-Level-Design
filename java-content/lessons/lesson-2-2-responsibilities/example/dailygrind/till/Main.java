package dailygrind.till;

import java.util.List;

/** A barista rings up Ana's order on the till; each class does the part it owns. */
public class Main {
    public static void main(String[] args) {
        Menu menu = new Menu(List.of(new MenuItem("latte", 380), new MenuItem("mocha", 420)));
        Till till = new Till(menu);

        Order order = till.startOrder("Ana");
        till.addDrink(order, "latte", Size.MEDIUM);
        till.addDrink(order, "mocha", Size.SMALL);
        System.out.println(till.checkout(order));

        try {
            till.addDrink(order, "milkshake", Size.LARGE);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        System.out.println("Lines: " + order.lines().size());
    }
}
