package dailygrind.ordering;

/** The core flow, end to end: build an order, total it, pay in cash. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order(42);
        order.add(new LineItem("latte", 450, 2));
        order.add(new LineItem("croissant", 325, 1));
        System.out.println("Ticket " + order.ticket() + " total: " + order.totalCents() + " cents");

        boolean paid = order.pay(new CashPayment(1_500));
        System.out.println("Paid: " + paid);
    }
}
