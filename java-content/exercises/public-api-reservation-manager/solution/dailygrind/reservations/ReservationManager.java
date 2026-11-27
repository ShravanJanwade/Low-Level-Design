package dailygrind.reservations;

import java.time.LocalTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Table bookings for the café. Each booking holds one table for its time slot. */
public final class ReservationManager {
    private final int tables;
    private final Map<String, Reservation> byName = new HashMap<>();

    public ReservationManager(int tables) {
        if (tables < 1) {
            throw new IllegalArgumentException("The café needs at least one table");
        }
        this.tables = tables;
    }

    /** Books a table, or throws if the name is already booked or no table is free. */
    public void book(String name, int partySize, LocalTime time) {
        Reservation reservation = new Reservation(name, partySize, time);
        if (byName.containsKey(name)) {
            throw new IllegalStateException(name + " already has a booking");
        }
        if (freeTablesAt(time) == 0) {
            throw new IllegalStateException("No table free at " + time);
        }
        byName.put(name, reservation);
    }

    /** Cancels this name's booking, or throws IllegalArgumentException if there is none. */
    public void cancel(String name) {
        if (byName.remove(name) == null) {
            throw new IllegalArgumentException("No booking for " + name);
        }
    }

    /** The booking for this name, if there is one. Changes nothing. */
    public Optional<Reservation> findByName(String name) {
        return Optional.ofNullable(byName.get(name));
    }

    /** How many tables are still free at this time. Changes nothing. */
    public int freeTablesAt(LocalTime time) {
        long taken = byName.values().stream().filter(reservation -> reservation.time().equals(time)).count();
        return tables - (int) taken;
    }

    /** Every booking, earliest first, in a list that callers cannot change. */
    public List<Reservation> reservations() {
        return byName.values().stream()
                .sorted(Comparator.comparing(Reservation::time).thenComparing(Reservation::name))
                .toList();
    }
}
