package movieticketbooking.service;

import java.time.LocalDate;
import java.util.List;
import movieticketbooking.model.Booking;
import movieticketbooking.model.Show;
import movieticketbooking.strategy.PricingPolicy;

/** The one place customers go: find shows, see which seats are free, and book them. */
public final class BookingService {

    public BookingService(PricingPolicy pricing) {
        throw new UnsupportedOperationException("Part 1: keep the pricing policy");
    }

    /** Lists a show so that customers can find it and book its seats. */
    public void addShow(Show show) {
        throw new UnsupportedOperationException("Part 1: list the show, refusing an id that is taken");
    }

    /** The shows of a movie that start on this date, earliest first; the title ignores case. */
    public List<Show> searchShows(String movieTitle, LocalDate date) {
        throw new UnsupportedOperationException(
                "Part 1: find the movie's shows on that date and sort them by start time, then id");
    }

    /** The ids of the show's free seats, in the screen's order. */
    public List<String> availableSeats(String showId) {
        throw new UnsupportedOperationException("Part 1: list the seats nobody has booked");
    }

    /** Books every seat or none, and returns the booking with its price. */
    public Booking book(String showId, List<String> seatIds, String customer) {
        throw new UnsupportedOperationException(
                "Part 1: check every seat, price them, then book them all");
    }
}
