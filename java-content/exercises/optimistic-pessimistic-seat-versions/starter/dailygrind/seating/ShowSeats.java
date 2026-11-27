package dailygrind.seating;

import java.util.concurrent.atomic.AtomicReference;

/** A show's seats. Every seat map has a version, but nothing checks it, so bookings get lost. */
public final class ShowSeats {
    private final AtomicReference<Seats> current;

    public ShowSeats(int capacity) {
        this.current = new AtomicReference<>(Seats.empty(capacity));
    }

    /** The latest seat map, with its version. */
    public Seats current() {
        return current.get();
    }

    /** Books the seat a customer picked while looking at the map at expectedVersion. */
    public Seats book(long expectedVersion, int seat, String customer) {
        Seats next = current.get().with(seat, customer);
        current.set(next);
        return next;
    }

    /** Lets the chooser pick a seat from the latest map, books it, and returns the seat number. */
    public int bookChosen(String customer, SeatChooser chooser) {
        Seats seen = current.get();
        int seat = chooser.choose(seen);
        current.set(seen.with(seat, customer));
        return seat;
    }
}
