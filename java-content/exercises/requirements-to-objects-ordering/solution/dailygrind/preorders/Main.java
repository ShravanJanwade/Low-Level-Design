package dailygrind.preorders;

import java.time.LocalTime;

/** Ana pre-orders two croissants and a muffin, then the shop packs the order and she collects it. */
public class Main {
    public static void main(String[] args) {
        Pastry croissant = new Pastry("croissant", 350);
        Pastry muffin = new Pastry("blueberry muffin", 300);

        PreOrder order = new PreOrder("Ana", LocalTime.of(8, 30));
        order.add(croissant, 2);
        order.add(muffin, 1);
        String pickup = order.customerName() + " collects at " + order.pickupTime();
        System.out.println(pickup + ": " + order.totalCents() + " cents");

        order.markReady();
        order.markCollected();
        System.out.println("Status: " + order.status());
    }
}
