package dailygrind.bookings;

import java.time.LocalDate;

/** One booking: who, how many, which table and which evening. */
public record Booking(String id, String customer, int partySize, int tableNumber, LocalDate date) {}
