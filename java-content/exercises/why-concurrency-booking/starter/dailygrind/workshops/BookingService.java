package dailygrind.workshops;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Books seats for the latte-art workshop. One service handles every customer's request. */
public final class BookingService {
    private final List<String> seats;
    private final long priceCents;
    private final PaymentGateway payments;
    private final Map<String, Booking> bookings = new HashMap<>();
    private int nextNumber = 1;
    private long takingsCents;

    public BookingService(List<String> seats, long priceCents, PaymentGateway payments) {
        this.seats = List.copyOf(seats);
        this.priceCents = priceCents;
        this.payments = Objects.requireNonNull(payments, "payments");
    }

    /** Books the seat, charges the customer, and returns the booking. */
    public Booking book(String seat, String customer) {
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
    public Optional<Booking> bookingFor(String seat) {
        return Optional.ofNullable(bookings.get(seat));
    }

    /** Everything taken for bookings so far. */
    public long takingsCents() {
        return takingsCents;
    }
}
