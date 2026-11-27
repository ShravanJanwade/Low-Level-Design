package dailygrind.channels;

/** The ticket the barista reads: how many drinks, and what to serve them in. */
public class BaristaTicket {
    public String print(Order order) {
        String packaging = switch (order.channel()) {
            case "HERE" -> "mugs";
            case "TO_GO" -> "paper cups";
            case "DELIVERY" -> "paper cups in a sealed bag";
            case "CATERING" -> "thermal carafes";
            default -> throw new IllegalArgumentException("Unknown channel: " + order.channel());
        };
        return "Serve " + order.drinks() + " in " + packaging;
    }
}
