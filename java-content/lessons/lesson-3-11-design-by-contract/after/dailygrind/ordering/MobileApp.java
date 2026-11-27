package dailygrind.ordering;

/** The mobile app. The name comes from the customer's account; the order checks it. */
public final class MobileApp {
    public Order orderLattes(String accountName, int cups) {
        return new Order(accountName, cups);
    }
}
