package dailygrind.catering;

import java.util.List;

/** Builds the same 300-cup order, with every cup sharing one of three drink types. */
public class Main {
    private static final List<String> DRINKS = List.of("Latte", "Mocha", "Tea");
    private static final int GUESTS = 300;

    public static void main(String[] args) {
        DrinkTypes types = new DrinkTypes();
        CateringOrder order = new CateringOrder(types);
        for (int i = 0; i < GUESTS; i++) {
            order.add(DRINKS.get(i % DRINKS.size()), "Guest " + (i + 1));
        }
        List<Cup> cups = order.cups();
        System.out.println(cups.get(0).label());
        System.out.println(cups.get(3).label());
        System.out.println(cups.size() + " cups share " + types.size() + " drink types");
        System.out.println("Icon bytes held: " + types.iconBytes());
        System.out.println("Total: " + order.totalCents() + " cents");
        System.out.println("Same Latte object: " + (cups.get(0).type() == cups.get(3).type()));
    }
}
