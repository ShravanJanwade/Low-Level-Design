package dailygrind.bookings;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

/** It is Thursday, 6 pm. Two parties cancel their weekend bookings, and one tries twice. */
public class Main {
    public static void main(String[] args) {
        Clock clock = Clock.fixed(Instant.parse("2026-11-26T18:00:00Z"), ZoneOffset.UTC);
        BookingRepository bookings = new InMemoryBookingRepository();
        bookings.save(new Booking("B-1", "Maya", 6, LocalDateTime.of(2026, 11, 28, 19, 0), 3000));
        bookings.save(new Booking("B-2", "Sam", 6, LocalDateTime.of(2026, 11, 27, 13, 0), 3000));

        Payments payments = (customer, cents) -> System.out.println("Card refund to " + customer + ": " + money(cents));
        Notifier notifier = (booking, refund) ->
                System.out.println("Text to " + booking.customer() + ": " + booking.id() + " is cancelled, " + money(refund) + " back");
        CancellationService cancellations = new CancellationService(bookings, payments, notifier, clock);
        RefundQuote quotes = new RefundQuote(bookings, clock);

        System.out.println("Website quote for B-1: " + money(quotes.quoteCents("B-1")));
        cancellations.cancel("B-1");
        cancellations.cancel("B-2");
        try {
            cancellations.cancel("B-2");
        } catch (BookingNotFoundException e) {
            System.out.println(e.getMessage());
        }
    }

    private static String money(long cents) {
        return cents / 100 + "." + String.format("%02d", cents % 100);
    }
}
