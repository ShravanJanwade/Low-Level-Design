package movieticketbooking.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import movieticketbooking.exception.BookingNotFoundException;
import movieticketbooking.exception.HoldExpiredException;
import movieticketbooking.exception.ShowNotFoundException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.BookingStatus;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;
import movieticketbooking.strategy.HoldPolicy;
import movieticketbooking.strategy.PricingPolicy;

/**
 * The one place customers go: find shows, hold seats while paying, then confirm or cancel. Safe
 * for many customers at once: each show's SeatInventory is that show's lock.
 */
public final class BookingService {
    /** The standard hold, used when no HoldPolicy is given. */
    public static final Duration HOLD_TIME = Duration.ofMinutes(10);

    private static final Comparator<Show> EARLIEST_FIRST =
            Comparator.comparing(Show::startTime).thenComparing(Show::id);

    private final PricingPolicy pricing;
    private final HoldPolicy holds;
    private final Clock clock;
    // These span every show, so they are concurrent; each inventory's own monitor guards its insides.
    private final Map<String, SeatInventory> inventoryByShow = new ConcurrentHashMap<>();
    private final Map<String, SeatInventory> inventoryByBooking = new ConcurrentHashMap<>();
    private final AtomicLong nextBookingNumber = new AtomicLong(1);

    public BookingService(PricingPolicy pricing, Clock clock) {
        this(pricing, customer -> HOLD_TIME, clock);
    }

    public BookingService(PricingPolicy pricing, HoldPolicy holds, Clock clock) {
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.holds = Objects.requireNonNull(holds, "holds");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Lists a show so that customers can find it and book its seats. */
    public void addShow(Show show) {
        Objects.requireNonNull(show, "show");
        if (inventoryByShow.putIfAbsent(show.id(), new SeatInventory(show)) != null) {
            throw new IllegalArgumentException("Show " + show.id() + " is already listed");
        }
    }

    /** The shows of a movie that start on this date, earliest first; the title ignores case. */
    public List<Show> searchShows(String movieTitle, LocalDate date) {
        Objects.requireNonNull(movieTitle, "movieTitle");
        Objects.requireNonNull(date, "date");
        return inventoryByShow.values().stream()
                .map(SeatInventory::show)
                .filter(show -> show.movie().title().equalsIgnoreCase(movieTitle))
                .filter(show -> show.startTime().toLocalDate().equals(date))
                .sorted(EARLIEST_FIRST)
                .toList();
    }

    /** The ids of the show's free seats right now, in the screen's order. */
    public List<String> availableSeats(String showId) {
        SeatInventory inventory = inventory(showId);
        synchronized (inventory) {
            return inventory.freeSeatIds(clock.instant());
        }
    }

    /** Holds every seat or none for as long as the hold policy allows. Safe from any thread. */
    public Booking hold(String showId, List<String> seatIds, String customer) {
        requireCustomer(customer);
        SeatInventory inventory = inventory(showId);
        List<Seat> seats = inventory.seats(seatIds);
        long priceCents = pricing.priceCents(inventory.show(), seats);
        Duration holdTime = holds.holdTime(customer);
        synchronized (inventory) {
            Instant now = clock.instant();
            inventory.requireFree(seats, now);
            Booking booking = new Booking("B" + nextBookingNumber.getAndIncrement(), showId, idsOf(seats),
                    customer, priceCents, BookingStatus.HELD, now.plus(holdTime));
            inventory.add(booking);
            inventoryByBooking.put(booking.id(), inventory);
            return booking;
        }
    }

    /** Turns a hold that still counts into a confirmed booking; one whose time is up has expired. */
    public Booking confirm(String bookingId) {
        SeatInventory inventory = inventoryOf(bookingId);
        synchronized (inventory) {
            Booking current = inventory.current(bookingId, clock.instant());
            if (current.status() == BookingStatus.EXPIRED) {
                throw new HoldExpiredException(bookingId);
            }
            return inventory.replace(current.moveTo(BookingStatus.CONFIRMED));
        }
    }

    /** Cancels a live hold or a confirmed booking and frees its seats. */
    public Booking cancel(String bookingId) {
        SeatInventory inventory = inventoryOf(bookingId);
        synchronized (inventory) {
            Booking current = inventory.current(bookingId, clock.instant());
            return inventory.replace(current.moveTo(BookingStatus.CANCELLED));
        }
    }

    /** The booking as it stands now; a hold whose time is up shows as EXPIRED. */
    public Booking booking(String bookingId) {
        SeatInventory inventory = inventoryOf(bookingId);
        synchronized (inventory) {
            return inventory.current(bookingId, clock.instant());
        }
    }

    /** Holds and confirms in one step, as the box office does. */
    public Booking book(String showId, List<String> seatIds, String customer) {
        return confirm(hold(showId, seatIds, customer).id());
    }

    private SeatInventory inventory(String showId) {
        Objects.requireNonNull(showId, "showId");
        SeatInventory inventory = inventoryByShow.get(showId);
        if (inventory == null) {
            throw new ShowNotFoundException(showId);
        }
        return inventory;
    }

    private SeatInventory inventoryOf(String bookingId) {
        Objects.requireNonNull(bookingId, "bookingId");
        SeatInventory inventory = inventoryByBooking.get(bookingId);
        if (inventory == null) {
            throw new BookingNotFoundException(bookingId);
        }
        return inventory;
    }

    private static void requireCustomer(String customer) {
        Objects.requireNonNull(customer, "customer");
        if (customer.isBlank()) {
            throw new IllegalArgumentException("A booking needs a customer");
        }
    }

    private static List<String> idsOf(List<Seat> seats) {
        return seats.stream().map(Seat::id).toList();
    }
}
