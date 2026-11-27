package dailygrind.catering;

import java.util.List;

/** Builds a 300-cup catering order and shows how much icon data the cups carry. */
public class Main {
    private static final List<String> DRINKS = List.of("Latte", "Mocha", "Tea");
    private static final int GUESTS = 300;

    public static void main(String[] args) {
        CateringOrder order = new CateringOrder();
        for (int i = 0; i < GUESTS; i++) {
            order.add(DRINKS.get(i % DRINKS.size()), "Guest " + (i + 1));
        }
        System.out.println(order.cups().get(0).label());
        System.out.println(order.cups().size() + " cups hold " + order.iconBytes() + " bytes of icons");
    }
}
