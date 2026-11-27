package dailygrind.orders;

import java.time.LocalTime;

/** Builds a pickup order and an order for a table, then tries an order with nothing in it. */
public class Main {
    public static void main(String[] args) {
        Order pickup =
                Order.builder("Maya")
                        .item("Latte", 450)
                        .item("Blueberry scone", 325)
                        .pickupAt(LocalTime.of(8, 30))
                        .note("Oat milk in the latte")
                        .build();
        System.out.println(
                pickup.customer() + ": " + pickup.items().size() + " items, " + pickup.totalCents()
                        + " cents, pickup at " + pickup.pickupTime().orElseThrow());

        Order eatIn = Order.builder("Sam").item("Flat white", 400).table(7).build();
        System.out.println(eatIn.customer() + ": table " + eatIn.table().getAsInt());

        try {
            Order.builder("Lee").build();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
