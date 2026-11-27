package dailygrind.orders;

/** The till's view of the orders: it only places them. */
public interface OrderIntake {
    void place(String drink, long priceCents);
}
