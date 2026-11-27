package dailygrind.ordering;

/** The phone desk, where a barista types in orders during a call. The order checks them. */
public final class PhoneDesk {
    public Order orderLattes(String callerName, int cups) {
        return new Order(callerName, cups);
    }
}
