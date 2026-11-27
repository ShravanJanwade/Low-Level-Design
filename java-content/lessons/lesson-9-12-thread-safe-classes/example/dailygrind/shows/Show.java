package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** One show's seats. Thread-safe: every method that touches the seats holds this show's lock. */
public final class Show {
    private final ShowInfo info;
    private final Map<Integer, String> holders = new HashMap<>(); // guarded by this

    public Show(ShowInfo info) {
        this.info = Objects.requireNonNull(info, "info");
    }

    /** The show's fixed details. They are immutable, so reading them needs no lock. */
    public ShowInfo info() {
        return info;
    }

    /** Sells the seat to the customer; false if someone already holds it. */
    public synchronized boolean book(int seat, String customer) {
        Objects.requireNonNull(customer, "customer");
        if (seat < 1 || seat > info.seats()) {
            throw new IllegalArgumentException("No seat " + seat + " at " + info.id());
        }
        return holders.putIfAbsent(seat, customer) == null;
    }

    public synchronized int seatsLeft() {
        return info.seats() - holders.size();
    }

    public synchronized Optional<String> holderOf(int seat) {
        return Optional.ofNullable(holders.get(seat));
    }
}
