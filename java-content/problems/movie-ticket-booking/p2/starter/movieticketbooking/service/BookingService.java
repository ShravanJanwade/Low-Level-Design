package movieticketbooking.service;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import movieticketbooking.exception.ShowNotFoundException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;
import movieticketbooking.strategy.PricingPolicy;

/** The one place customers go: find shows, see which seats are free, and book them. */
public final class BookingService {
    /** How long a hold keeps its seats while the customer pays. */
    public static final Duration HOLD_TIME = Duration.ofMinutes(10);

    private static final Comparator<Show> EARLIEST_FIRST =
            Comparator.comparing(Show::startTime).thenComparing(Show::id);

    private final PricingPolicy pricing;
    private final Map<String, SeatInventory> inventoryByShow = new HashMap<>();
    private long nextBookingNumber = 1;

    public BookingService(PricingPolicy pricing) {
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    /** Part 2: replaces the constructor above; every hold reads the time from this clock. */
    public BookingService(PricingPolicy pricing, Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the pricing policy and the clock");
    }

    /** Lists a show so that customers can find it and book its seats. */
    public void addShow(Show show) {
        Objects.requireNonNull(show, "show");
        if (inventoryByShow.containsKey(show.id())) {
            throw new IllegalArgumentException("Show " + show.id() + " is already listed");
        }
        inventoryByShow.put(show.id(), new SeatInventory(show));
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

    /** The ids of the show's free seats, in the screen's order. */
    public List<String> availableSeats(String showId) {
        return inventory(showId).freeSeatIds();
    }

    /** Books every seat or none, and returns the booking with its price. */
    public Booking book(String showId, List<String> seatIds, String customer) {
        requireCustomer(customer);
        SeatInventory inventory = inventory(showId);
        List<Seat> seats = inventory.seats(seatIds);
        inventory.requireFree(seats);
        long priceCents = pricing.priceCents(inventory.show(), seats);
        Booking booking = new Booking("B" + nextBookingNumber, showId, idsOf(seats), customer, priceCents);
        nextBookingNumber++;
        inventory.add(booking);
        return booking;
    }

    /** Part 2: holds every seat or none for HOLD_TIME, and returns the HELD booking. */
    public Booking hold(String showId, List<String> seatIds, String customer) {
        throw new UnsupportedOperationException(
                "Part 2: check and price the seats as book does, then hold them until now plus HOLD_TIME");
    }

    /** Part 2: turns a hold that still counts into a confirmed booking. */
    public Booking confirm(String bookingId) {
        throw new UnsupportedOperationException(
                "Part 2: confirm a live hold; one whose time is up has expired instead");
    }

    /** Part 2: cancels a live hold or a confirmed booking and frees its seats. */
    public Booking cancel(String bookingId) {
        throw new UnsupportedOperationException("Part 2: move the booking to CANCELLED and free its seats");
    }

    /** Part 2: the booking as it stands now; a hold whose time is up shows as EXPIRED. */
    public Booking booking(String bookingId) {
        throw new UnsupportedOperationException("Part 2: find the booking and bring its status up to date");
    }

    private SeatInventory inventory(String showId) {
        Objects.requireNonNull(showId, "showId");
        SeatInventory inventory = inventoryByShow.get(showId);
        if (inventory == null) {
            throw new ShowNotFoundException(showId);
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
