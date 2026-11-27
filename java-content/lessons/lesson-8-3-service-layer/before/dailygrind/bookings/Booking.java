package dailygrind.bookings;

import java.time.LocalDateTime;

/** A booking. Just the data: every rule about it lives somewhere else. */
public record Booking(String id, String customer, int partySize, LocalDateTime start, long depositCents) {}
