package dailygrind.bookings.service;

import dailygrind.bookings.exception.NoTableFreeException;
import dailygrind.bookings.model.Booking;
import dailygrind.bookings.model.Table;
import dailygrind.bookings.repository.BookingRepository;
import dailygrind.bookings.strategy.DepositPolicy;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** Books a table: finds a free one that fits, asks for the deposit and saves the booking. */
public final class BookingService {
    private final List<Table> tables;
    private final BookingRepository bookings;
    private final DepositPolicy deposits;

    public BookingService(List<Table> tables, BookingRepository bookings, DepositPolicy deposits) {
        this.tables = List.copyOf(tables);
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.deposits = Objects.requireNonNull(deposits, "deposits");
    }

    public Booking book(String customer, int partySize) {
        Table table = smallestFreeTableFor(partySize);
        long depositCents = deposits.depositCents(partySize);
        Booking booking = new Booking(bookings.nextId(), customer, partySize, table.number(), depositCents);
        bookings.save(booking);
        return booking;
    }

    private Table smallestFreeTableFor(int partySize) {
        Set<Integer> taken = bookings.findAll().stream().map(Booking::tableNumber).collect(Collectors.toSet());
        return tables.stream()
                .filter(table -> table.fits(partySize) && !taken.contains(table.number()))
                .min(Comparator.comparingInt(Table::seats))
                .orElseThrow(() -> new NoTableFreeException(partySize));
    }
}
