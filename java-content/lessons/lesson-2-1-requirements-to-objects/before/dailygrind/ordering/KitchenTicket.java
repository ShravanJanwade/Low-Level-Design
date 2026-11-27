package dailygrind.ordering;

/** Tells the kitchen which cup to grab for each drink. */
public class KitchenTicket {
    public String cupFor(String size) {
        if (size.equals("SMALL")) {
            return "8 oz cup";
        }
        return "12 oz cup";
    }
}
