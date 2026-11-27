package dailygrind.orders;

/** Moves one order from paid to ready and shows what the kitchen and the customer saw. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order(42, "Latte");
        KitchenScreen kitchen = new KitchenScreen();
        CustomerApp app = new CustomerApp();
        order.subscribe(kitchen);
        order.subscribe(app);

        order.advanceTo(OrderStatus.PAID);
        System.out.println("Kitchen: " + kitchen.queue());
        order.advanceTo(OrderStatus.BREWING);
        order.advanceTo(OrderStatus.READY);
        System.out.println("Kitchen: " + kitchen.queue());
        System.out.println("Customer: " + app.messages());
    }
}
