package dailygrind.bookings;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** Stores bookings as text rows in the till's database. The service cannot tell the difference. */
public final class TillBookingRepository implements BookingRepository {
    private static final String TABLE = "bookings";

    private final TillDatabase database;

    public TillBookingRepository(TillDatabase database) {
        this.database = Objects.requireNonNull(database, "database");
    }

    @Override
    public String nextId() {
        return "B-" + database.nextValue("booking_ids");
    }

    @Override
    public void save(Booking booking) {
        database.put(TABLE, booking.id(), toRow(booking));
    }

    @Override
    public Optional<Booking> findById(String id) {
        return database.get(TABLE, id).map(TillBookingRepository::fromRow);
    }

    @Override
    public List<Booking> findByDate(LocalDate date) {
        return database.rows(TABLE).stream()
                .map(TillBookingRepository::fromRow)
                .filter(booking -> booking.date().equals(date))
                .sorted(Comparator.comparingInt(Booking::tableNumber))
                .toList();
    }

    @Override
    public boolean delete(String id) {
        return database.delete(TABLE, id);
    }

    private static String toRow(Booking b) {
        return b.id() + ";" + b.customer() + ";" + b.partySize() + ";" + b.tableNumber() + ";" + b.date();
    }

    private static Booking fromRow(String row) {
        String[] c = row.split(";");
        return new Booking(c[0], c[1], Integer.parseInt(c[2]), Integer.parseInt(c[3]), LocalDate.parse(c[4]));
    }
}
