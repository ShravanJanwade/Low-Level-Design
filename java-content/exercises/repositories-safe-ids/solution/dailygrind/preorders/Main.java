package dailygrind.preorders;

import java.time.LocalTime;
import java.util.List;

/** Saves four pre-orders, cancels one, and looks a few up. */
public class Main {
    public static void main(String[] args) {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        save(preOrders, "Maya", "flat white", LocalTime.of(8, 15));
        save(preOrders, "Sam", "latte", LocalTime.of(8, 30));
        save(preOrders, "Maya", "mocha", LocalTime.of(8, 5));
        System.out.println("Cancelled P-2: " + preOrders.delete("P-2"));
        save(preOrders, "Lee", "espresso", LocalTime.of(8, 45));

        List<String> maya = preOrders.findByCustomer("Maya").stream().map(Main::describe).toList();
        System.out.println("Maya picks up: " + String.join(", ", maya));
        System.out.println("P-2 now: " + preOrders.findById("P-2").map(Main::describe));
    }

    private static void save(PreOrderRepository preOrders, String customer, String drink, LocalTime pickupAt) {
        PreOrder preOrder = new PreOrder(preOrders.nextId(), customer, drink, pickupAt);
        preOrders.save(preOrder);
        System.out.println("Saved " + describe(preOrder) + " for " + customer);
    }

    private static String describe(PreOrder preOrder) {
        return preOrder.id() + " " + preOrder.drink() + " at " + preOrder.pickupAt();
    }
}
