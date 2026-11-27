package dailygrind.ordering;

/** The self-service kiosk. It passes what the customer typed to the order, which checks it. */
public final class Kiosk {
    public Order orderLattes(String typedName, int cups) {
        return new Order(typedName, cups);
    }
}
