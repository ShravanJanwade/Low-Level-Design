package dailygrind.ordering;

/** Makes drinks. Stock is now checked before the order reaches the kitchen. */
public final class Kitchen {
    public String prepare(String customer, String drink) {
        return drink + " for " + customer;
    }
}
