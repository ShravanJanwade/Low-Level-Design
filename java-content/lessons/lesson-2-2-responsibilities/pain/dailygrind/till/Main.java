package dailygrind.till;

/** Rings up Ana's order through OrderManager, which reaches into every other class. */
public class Main {
    public static void main(String[] args) {
        OrderManager manager = new OrderManager();
        Order order = new Order("Ana");
        manager.addLine(order, new MenuItem("latte", 380), Size.MEDIUM);
        manager.addLine(order, new MenuItem("mocha", 420), Size.SMALL);
        System.out.println(order.getCustomer() + " pays " + manager.orderTotal(order));

        order.getLines().add(new OrderLine()); // nothing stops a half-built line
        System.out.println("Lines: " + order.getLines().size());
        try {
            manager.orderTotal(order);
        } catch (NullPointerException e) {
            System.out.println("Total failed: a line has no item");
        }
    }
}
