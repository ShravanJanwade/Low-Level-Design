package movietickets;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** One show's seats. Booking checks and records a seat in one step, under this show's lock. */
public final class Show {
    private final String title;
    private final Set<String> seats;
    private final Map<String, String> bookedBy = new HashMap<>(); // guarded by this

    public Show(String title, Set<String> seats) {
        this.title = Objects.requireNonNull(title, "title");
        this.seats = Set.copyOf(seats);
    }

    /** Books the seat for the user; false if someone already has it. */
    public synchronized boolean book(String seat, String user) {
        if (!seats.contains(seat)) {
            throw new IllegalArgumentException("No seat " + seat + " in " + title);
        }
        if (bookedBy.containsKey(seat)) {
            return false;
        }
        bookedBy.put(seat, user);
        return true;
    }

    /** Who has the seat, if anyone. */
    public synchronized Optional<String> holderOf(String seat) {
        return Optional.ofNullable(bookedBy.get(seat));
    }
}
