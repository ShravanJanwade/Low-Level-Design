package dailygrind.workshops;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Books seats for the latte-art workshop. One service handles every customer's thread. */
public final class BookingService {
    private final List<String> seats; // never changes: safe to share without a lock
    private final long priceCents; // never changes
    private final PaymentGateway payments;
    private final Map<String, Booking> bookings = new HashMap<>(); // guarded by this
    private int nextNumber = 1; // guarded by this
    private long takingsCents; // guarded by this

    public BookingService(List<String> seats, long priceCents, PaymentGateway payments) {
        this.seats = List.copyOf(seats);
        this.priceCents = priceCents;
        this.payments = Objects.requireNonNull(payments, "payments");
    }

    /** Books the seat, charges the customer, and returns the booking, one booking at a time. */
    public synchronized Booking book(String seat, String customer) {
        if (!seats.contains(seat)) {
            throw new IllegalArgumentException("There is no seat " + seat);
        }
        if (bookings.containsKey(seat)) {
            throw new SeatTakenException(seat);
        }
        String reference = "B" + nextNumber;
        payments.charge(customer, priceCents, reference);
        Booking booking = new Booking(reference, seat, customer, priceCents);
        bookings.put(seat, booking);
        nextNumber++;
        takingsCents += priceCents;
        return booking;
    }

    /** The booking for a seat, if it has one. */
    public synchronized Optional<Booking> bookingFor(String seat) {
        return Optional.ofNullable(bookings.get(seat));
    }

    /** Everything taken for bookings so far. */
    public synchronized long takingsCents() {
        return takingsCents;
    }
}
