package dailygrind.bookings;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Books the upstairs tables. It stores bookings, applies every rule and returns the booking. */
public class BookingDesk {
    private final Map<Integer, Integer> seatsByTable = new LinkedHashMap<>();
    private final List<Booking> bookings = new ArrayList<>();
    private int nextId = 1;

    public void addTable(int number, int seats) {
        seatsByTable.put(number, seats);
    }

    public Booking book(String customer, int partySize) {
        Integer best = null;
        for (Map.Entry<Integer, Integer> table : seatsByTable.entrySet()) {
            boolean fits = table.getValue() >= partySize;
            boolean free = bookings.stream().noneMatch(b -> b.tableNumber() == table.getKey());
            if (fits && free && (best == null || table.getValue() < seatsByTable.get(best))) {
                best = table.getKey();
            }
        }
        if (best == null) {
            throw new IllegalStateException("No free table for a party of " + partySize);
        }
        long depositCents = partySize >= 6 ? 500L * partySize : 0;
        Booking booking = new Booking("B-" + nextId++, customer, partySize, best, depositCents);
        bookings.add(booking);
        return booking;
    }
}
