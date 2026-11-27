package dailygrind.channels;

/** The ticket the barista reads: how many drinks, and what to serve them in. */
public final class BaristaTicket {
    public String print(Order order) {
        return "Serve " + order.drinks() + " in " + order.channel().packaging();
    }
}
