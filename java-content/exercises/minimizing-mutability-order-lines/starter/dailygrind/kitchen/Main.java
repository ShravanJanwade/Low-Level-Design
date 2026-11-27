package dailygrind.kitchen;

/** The kitchen screen keeps a line from an order; then the order is changed behind its back. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order();
        order.getLines().add(new OrderLine("latte", 2));
        OrderLine ticket = order.getLines().get(0);

        order.getLines().get(0).setQuantity(3);
        new Barista().make(order);
        order.setStatus(OrderStatus.PLACED);
        System.out.println(order.status() + ", and the kitchen ticket now says " + ticket.quantity() + " lattes");
    }
}
