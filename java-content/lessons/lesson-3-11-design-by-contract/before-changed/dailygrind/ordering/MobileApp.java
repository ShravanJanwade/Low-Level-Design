package dailygrind.ordering;

/** The mobile app. It checks the cup count; the name comes from the customer's account. */
public class MobileApp {
    public Order orderLattes(String accountName, int cups) {
        if (cups < 1) {
            throw new IllegalArgumentException("Order at least one cup");
        }
        if (cups > 20) {
            throw new IllegalArgumentException("At most 20 cups per order");
        }
        return new Order(accountName, cups);
    }
}
