package dailygrind.seating;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;

/** A show's seats, booked optimistically: no locks, a version check, and a retry loop. */
public final class ShowSeats {
    private final AtomicReference<Seats> current;

    public ShowSeats(int capacity) {
        this.current = new AtomicReference<>(Seats.empty(capacity));
    }

    /** The latest seat map, with its version. */
    public Seats current() {
        return current.get();
    }

    /** Books the seat a customer picked at expectedVersion; throws if the map has changed since. */
    public Seats book(long expectedVersion, int seat, String customer) {
        Seats seen = current.get();
        if (seen.version() != expectedVersion) {
            throw new StaleVersionException(expectedVersion, seen.version());
        }
        Seats next = seen.with(seat, customer);
        if (!current.compareAndSet(seen, next)) {
            throw new StaleVersionException(expectedVersion, current.get().version());
        }
        return next;
    }

    /** Lets the chooser pick from the latest map and books it, choosing again after a conflict. */
    public int bookChosen(String customer, SeatChooser chooser) {
        Objects.requireNonNull(chooser, "chooser");
        while (true) {
            Seats seen = current.get();
            int seat = chooser.choose(seen);
            if (current.compareAndSet(seen, seen.with(seat, customer))) {
                return seat;
            }
        }
    }
}
