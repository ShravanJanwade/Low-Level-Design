package dailygrind.ordering;

/** Holds back portions of a drink for an order, and puts them back if the order falls through. */
public interface Inventory {
    boolean reserve(String drink);

    void release(String drink);
}
