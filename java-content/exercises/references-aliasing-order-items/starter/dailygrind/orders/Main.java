package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** Rings up Ana's order, then lets the end-of-day report use the list it gets back. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte", "croissant")));
        System.out.println("Receipt: " + order.getItems());

        List<String> items = order.getItems();
        try {
            items.clear(); // the report reuses the list it was given as scratch space
        } catch (UnsupportedOperationException e) {
            System.out.println("getItems() refused the change");
        }
        System.out.println("Receipt: " + order.getItems());
    }
}
