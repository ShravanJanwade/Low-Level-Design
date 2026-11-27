package dailygrind.reservations;

import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Table bookings for the café. Each booking holds one table for its time slot. */
public class ReservationManager {
    private final int tables;
    private final Map<String, Reservation> byName = new HashMap<>();

    public ReservationManager(int tables) {
        if (tables < 1) {
            throw new IllegalArgumentException("The café needs at least one table");
        }
        this.tables = tables;
    }

    /** Old API: books a table, or cancels the booking when cancel is true. False means it failed. */
    public boolean process(String name, int partySize, LocalTime time, boolean cancel) {
        if (cancel) {
            return byName.remove(name) != null;
        }
        if (byName.containsKey(name) || tablesTakenAt(time) >= tables) {
            return false;
        }
        byName.put(name, new Reservation(name, partySize, time));
        return true;
    }

    /** Old API: the booking for this name, or null. */
    public Reservation get(String name) {
        return byName.get(name);
    }

    /** Old API: free tables at this time. It also forgets every booking from earlier in the day. */
    public int check(LocalTime time) {
        byName.values().removeIf(reservation -> reservation.time().isBefore(time));
        return tables - tablesTakenAt(time);
    }

    /** Old API: every booking, so callers can look through them. */
    public Map<String, Reservation> getAll() {
        return byName;
    }

    /** New API: books a table, or throws if the name is already booked or no table is free. */
    public void book(String name, int partySize, LocalTime time) {
        throw new UnsupportedOperationException("Book the table, or throw IllegalStateException");
    }

    /** New API: cancels this name's booking, or throws IllegalArgumentException if there is none. */
    public void cancel(String name) {
        throw new UnsupportedOperationException("Cancel the booking, or throw IllegalArgumentException");
    }

    /** New API: the booking for this name, if there is one. Changes nothing. */
    public Optional<Reservation> findByName(String name) {
        throw new UnsupportedOperationException("Return the booking wrapped in an Optional");
    }

    /** New API: how many tables are still free at this time. Changes nothing. */
    public int freeTablesAt(LocalTime time) {
        throw new UnsupportedOperationException("Count the free tables without changing anything");
    }

    /** New API: every booking, earliest first, in a list that callers cannot change. */
    public List<Reservation> reservations() {
        throw new UnsupportedOperationException("Return an unmodifiable list, earliest booking first");
    }

    private int tablesTakenAt(LocalTime time) {
        return (int) byName.values().stream().filter(reservation -> reservation.time().equals(time)).count();
    }
}
