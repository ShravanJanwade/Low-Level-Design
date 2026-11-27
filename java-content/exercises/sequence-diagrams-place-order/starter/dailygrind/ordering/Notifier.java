package dailygrind.ordering;

/** Tells a customer their order is placed. Implementations send asynchronously and return at once. */
public interface Notifier {
    void orderPlaced(String customer, String drink);
}
