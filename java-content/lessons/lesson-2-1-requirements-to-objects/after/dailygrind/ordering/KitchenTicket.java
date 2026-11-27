package dailygrind.ordering;

/** Tells the kitchen which cup to grab for each drink. */
public final class KitchenTicket {
    public String cupFor(OrderLine line) {
        return line.size().cupOunces() + " oz cup";
    }
}
