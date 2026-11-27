package dailygrind.orders;

/** Walks a flat white from placed to collected, then tries a move the rules forbid. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order("B-07");
        System.out.println("After PAID: " + OrderStatus.PAID.allowedNext());
        order.moveTo(OrderStatus.PAID);
        order.moveTo(OrderStatus.BREWING);
        order.moveTo(OrderStatus.READY);
        order.moveTo(OrderStatus.COLLECTED);
        System.out.println(order.id() + ": " + order.status().label());
        try {
            order.moveTo(OrderStatus.REFUNDED);
            System.out.println("Refunded a collected order");
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
