package dailygrind.bookings;

/** A confirmed booking: who is coming, how many, at which table, and the deposit they pay. */
public record Booking(String id, String customer, int partySize, int tableNumber, long depositCents) {}
