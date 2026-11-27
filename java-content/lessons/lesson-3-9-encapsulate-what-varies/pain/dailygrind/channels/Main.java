package dailygrind.channels;

/** One order per channel, then a typo that fails only when the order is placed. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        BaristaTicket ticket = new BaristaTicket();
        for (String channel : new String[] {"HERE", "TO_GO", "DELIVERY"}) {
            Order order = new Order(2, 900, channel);
            System.out.println(ticket.print(order) + ", total " + checkout.totalCents(order) + " cents");
        }

        try {
            new Order(2, 900, "TO-GO");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
