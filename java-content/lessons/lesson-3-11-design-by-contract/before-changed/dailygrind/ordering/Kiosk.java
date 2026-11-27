package dailygrind.ordering;

/** The self-service kiosk. It checks what the customer typed before it builds an order. */
public class Kiosk {
    public Order orderLattes(String typedName, int cups) {
        if (typedName == null || typedName.isBlank()) {
            throw new IllegalArgumentException("Type your name");
        }
        if (cups < 1) {
            throw new IllegalArgumentException("Order at least one cup");
        }
        if (cups > 20) {
            throw new IllegalArgumentException("At most 20 cups per order");
        }
        return new Order(typedName, cups);
    }
}
