package dailygrind.bookings;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Books the upstairs tables. It stores bookings, applies every rule and prints every result. */
public class BookingDesk {
    private final Map<Integer, Integer> seatsByTable = new LinkedHashMap<>();
    private final List<Booking> bookings = new ArrayList<>();
    private int nextId = 1;

    public void addTable(int number, int seats) {
        seatsByTable.put(number, seats);
    }

    public void book(String customer, int partySize) {
        Integer best = null;
        for (Map.Entry<Integer, Integer> table : seatsByTable.entrySet()) {
            boolean fits = table.getValue() >= partySize;
            boolean free = bookings.stream().noneMatch(b -> b.tableNumber() == table.getKey());
            if (fits && free && (best == null || table.getValue() < seatsByTable.get(best))) {
                best = table.getKey();
            }
        }
        if (best == null) {
            System.out.println("Sorry " + customer + ". No free table for a party of " + partySize);
            return;
        }
        long depositCents = partySize >= 6 ? 500L * partySize : 0;
        Booking booking = new Booking("B-" + nextId++, customer, partySize, best, depositCents);
        bookings.add(booking);
        System.out.println("Booked " + booking.id() + " for " + customer + ": table " + best
                + ", deposit " + depositCents / 100 + "." + String.format("%02d", depositCents % 100));
    }
}
