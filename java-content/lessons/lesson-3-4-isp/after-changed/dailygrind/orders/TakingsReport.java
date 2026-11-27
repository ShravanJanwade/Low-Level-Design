package dailygrind.orders;

/** The back office's view of the orders: the day's numbers. */
public interface TakingsReport {
    long takingsCents();

    int orderCount();
}
