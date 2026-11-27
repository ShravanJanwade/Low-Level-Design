package dailygrind.bookings;

/** Moves money back to the card a customer paid with. */
public interface Payments {
    void refund(String customer, long cents);
}
