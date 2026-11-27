package movieticketbooking;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import movieticketbooking.exception.HoldExpiredException;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;
import movieticketbooking.service.BookingService;
import movieticketbooking.strategy.SeatTypePricing;

/** Runs parts 1 and 2: search, then holds that are confirmed, refused, expired and cancelled. */
public final class Main {
    private static final Map<SeatType, Long> PRICES = Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-06T17:00:00Z"));
        BookingService cinema = new BookingService(new SeatTypePricing(PRICES), clock);
        listShows(cinema);
        printSearch(cinema, "dune: part two", LocalDate.parse("2026-03-06"));

        Booking alice = hold(cinema, clock, List.of("A3", "A4"), "alice");
        clock.advance(Duration.ofMinutes(4));
        System.out.println(time(clock) + " " + alice.id() + " is " + cinema.confirm(alice.id()).status());
        Booking bob = hold(cinema, clock, List.of("C1", "C2"), "bob");
        hold(cinema, clock, List.of("C2", "C3"), "carol");

        clock.advance(Duration.ofMinutes(11));
        System.out.println(time(clock) + " " + bob.id() + " is " + cinema.booking(bob.id()).status());
        Booking carol = hold(cinema, clock, List.of("C2", "C3"), "carol");
        tryToConfirm(cinema, clock, bob);
        clock.advance(Duration.ofMinutes(1));
        System.out.println(time(clock) + " carol cancels " + carol.id() + ": " + cinema.cancel(carol.id()).status());
        Booking dave = cinema.book("S1", List.of("B1"), "dave");
        System.out.println(time(clock) + " dave buys B1 at the box office: " + dave.id() + ", " + dave.status());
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

    private static Booking hold(BookingService cinema, ManualClock clock, List<String> seatIds, String customer) {
        try {
            Booking held = cinema.hold("S1", seatIds, customer);
            System.out.println(time(clock) + " " + customer + " holds S1 seats " + String.join(", ", held.seatIds())
                    + " for " + dollars(held.priceCents()) + " until " + time(held.expiresAt())
                    + " (" + held.id() + ", " + held.status() + ")");
            return held;
        } catch (SeatUnavailableException refused) {
            System.out.println(time(clock) + " " + customer + " is refused: " + refused.getMessage());
            return null;
        }
    }

    private static void tryToConfirm(BookingService cinema, ManualClock clock, Booking booking) {
        try {
            cinema.confirm(booking.id());
        } catch (HoldExpiredException tooLate) {
            System.out.println(time(clock) + " " + booking.customer() + " pays too late: " + tooLate.getMessage());
        }
    }

    private static void printSearch(BookingService cinema, String title, LocalDate date) {
        List<Show> shows = cinema.searchShows(title, date);
        String found = shows.stream()
                .map(show -> show.id() + " at " + show.startTime().toLocalTime() + " in " + show.screen().name())
                .collect(Collectors.joining(", "));
        System.out.println("Shows of " + shows.get(0).movie().title() + " on " + date + ": " + found);
    }

    private static void printFreeSeats(BookingService cinema, String showId) {
        System.out.println(showId + " free seats: " + String.join(" ", cinema.availableSeats(showId)));
    }

    private static LocalTime time(ManualClock clock) {
        return time(clock.instant());
    }

    private static LocalTime time(Instant instant) {
        return LocalTime.ofInstant(instant, ZoneOffset.UTC);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
