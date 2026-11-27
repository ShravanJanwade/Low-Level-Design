package dailygrind.kitchen;

/** The kitchen screen keeps a line from an order; changing the order cannot rewrite it. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order();
        order.add(new OrderLine("latte", 2));
        OrderLine ticket = order.lines().get(0);

        order.changeQuantity("latte", 3);
        new Barista().make(order);
        System.out.println(order.status() + ", " + order.lines().get(0).quantity()
                + " lattes, and the kitchen ticket still says " + ticket.quantity());
        try {
            order.cancel();
        } catch (IllegalStateException e) {
            System.out.println("refused: " + e.getMessage());
        }
    }
}
