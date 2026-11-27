package dailygrind.ordering;

/** Makes drinks. It knows nothing about stock or payment. */
public final class Kitchen {
    public String prepare(String customer, String drink) {
        return drink + " for " + customer;
    }
}
