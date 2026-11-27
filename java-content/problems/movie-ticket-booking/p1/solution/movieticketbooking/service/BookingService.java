package movieticketbooking.service;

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
    private static final Comparator<Show> EARLIEST_FIRST =
            Comparator.comparing(Show::startTime).thenComparing(Show::id);

    private final PricingPolicy pricing;
    private final Map<String, SeatInventory> inventoryByShow = new HashMap<>();
    private long nextBookingNumber = 1;

    public BookingService(PricingPolicy pricing) {
        this.pricing = Objects.requireNonNull(pricing, "pricing");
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
