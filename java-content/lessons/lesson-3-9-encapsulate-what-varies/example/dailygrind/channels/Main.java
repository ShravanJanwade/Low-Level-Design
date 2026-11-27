package dailygrind.channels;

import java.util.List;

/** One order per channel, all handled by the same Checkout and BaristaTicket. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        BaristaTicket ticket = new BaristaTicket();
        List<OrderChannel> channels = List.of(new ForHere(), new ToGo(), new Delivery());

        for (OrderChannel channel : channels) {
            Order order = new Order(2, 900, channel);
            System.out.println(ticket.print(order) + ", total " + checkout.totalCents(order) + " cents");
        }
    }
}
