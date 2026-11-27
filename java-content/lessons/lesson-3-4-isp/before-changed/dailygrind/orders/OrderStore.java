package dailygrind.orders;

import java.util.List;

/** Everything any part of the café might want from the day's orders, in one interface. */
public interface OrderStore {
    /** Used by the till. */
    void place(String drink, long priceCents);

    /** Used by the pickup screen. */
    List<String> waiting();

    /** Used by the back office. */
    long takingsCents();

    /** Used by the back office. */
    int orderCount();
}
