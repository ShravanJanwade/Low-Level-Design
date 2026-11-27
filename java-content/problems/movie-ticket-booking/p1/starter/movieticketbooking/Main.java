package movieticketbooking;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;
import movieticketbooking.service.BookingService;
import movieticketbooking.strategy.SeatTypePricing;

/** Runs part 1: find a movie's shows on one day, then book seats until a request is refused. */
public final class Main {
    private static final Map<SeatType, Long> PRICES = Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L);

    public static void main(String[] args) {
        BookingService cinema = new BookingService(new SeatTypePricing(PRICES));
        listShows(cinema);

        printSearch(cinema, "dune: part two", LocalDate.parse("2026-03-06"));
        printFreeSeats(cinema, "S1");
        book(cinema, "S1", List.of("A3", "A4"), "alice");
        book(cinema, "S1", List.of("C1", "C2"), "bob");
        book(cinema, "S1", List.of("A4", "B4"), "carol");
        book(cinema, "S1", List.of("B3", "B4"), "carol");
        printFreeSeats(cinema, "S1");
    }

    /** Two screens and four shows; the back row of each screen is premium. */
    private static void listShows(BookingService cinema) {
        Movie dune = new Movie("Dune: Part Two", 166);
        Movie insideOut = new Movie("Inside Out 2", 96);
        Screen one = Screen.of("Screen 1", 3, 4, 1);
        Screen two = Screen.of("Screen 2", 2, 5, 1);
        cinema.addShow(new Show("S1", dune, one, LocalDateTime.parse("2026-03-06T18:00")));
        cinema.addShow(new Show("S2", dune, two, LocalDateTime.parse("2026-03-06T15:00")));
        cinema.addShow(new Show("S3", insideOut, two, LocalDateTime.parse("2026-03-06T18:30")));
        cinema.addShow(new Show("S4", dune, one, LocalDateTime.parse("2026-03-07T18:00")));
    }

    private static void printSearch(BookingService cinema, String title, LocalDate date) {
        List<Show> shows = cinema.searchShows(title, date);
        String found = shows.stream()
                .map(show -> show.id() + " at " + show.startTime().toLocalTime() + " in " + show.screen().name())
                .collect(Collectors.joining(", "));
        System.out.println("Shows of " + shows.get(0).movie().title() + " on " + date + ": " + found);
    }

    private static void book(BookingService cinema, String showId, List<String> seatIds, String customer) {
        try {
            Booking booking = cinema.book(showId, seatIds, customer);
            System.out.println(booking.id() + ": " + customer + " books " + showId + " seats "
                    + String.join(", ", booking.seatIds()) + " for " + dollars(booking.priceCents()));
        } catch (SeatUnavailableException refused) {
            System.out.println(customer + " is refused: " + refused.getMessage());
        }
    }

    private static void printFreeSeats(BookingService cinema, String showId) {
        System.out.println(showId + " free seats: " + String.join(" ", cinema.availableSeats(showId)));
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
