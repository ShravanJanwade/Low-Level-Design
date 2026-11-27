package movieticketbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.ManualClock;
import movieticketbooking.exception.HoldExpiredException;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.exception.ShowNotFoundException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.BookingStatus;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;
import movieticketbooking.strategy.SeatTypePricing;

@DisplayName("BookingService, parts 1 and 2")
class BookingServiceTest {
    private static final Movie DUNE = new Movie("Dune: Part Two", 166);
    private static final Movie INSIDE_OUT = new Movie("Inside Out 2", 96);
    private static final Screen ONE = Screen.of("Screen 1", 3, 4, 1);
    private static final Screen TWO = Screen.of("Screen 2", 2, 5, 1);
    private static final LocalDate MARCH_6 = LocalDate.parse("2026-03-06");
    private static final Instant FIVE_PM = Instant.parse("2026-03-06T17:00:00Z");

    private final ManualClock clock = new ManualClock(FIVE_PM);
    private final BookingService cinema = new BookingService(
            new SeatTypePricing(Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L)), clock);

    BookingServiceTest() {
        cinema.addShow(new Show("S1", DUNE, ONE, LocalDateTime.parse("2026-03-06T18:00")));
        cinema.addShow(new Show("S2", DUNE, TWO, LocalDateTime.parse("2026-03-06T15:00")));
        cinema.addShow(new Show("S3", INSIDE_OUT, TWO, LocalDateTime.parse("2026-03-06T18:30")));
        cinema.addShow(new Show("S4", DUNE, ONE, LocalDateTime.parse("2026-03-07T18:00")));
    }

    @Test
    @DisplayName("search finds a movie's shows on one date, earliest first")
    void searchByMovieAndDate() {
        List<Show> shows = cinema.searchShows("Dune: Part Two", MARCH_6);

        assertEquals(List.of("S2", "S1"), shows.stream().map(Show::id).toList());
    }

    @Test
    @DisplayName("search ignores the title's case and leaves out other movies and other days")
    void searchIgnoresCase() {
        assertEquals(List.of("S4"), cinema.searchShows("DUNE: PART TWO", MARCH_6.plusDays(1)).stream().map(Show::id).toList());
        assertEquals(List.of(), cinema.searchShows("Inside Out 2", MARCH_6.plusDays(1)));
    }

    @Test
    @DisplayName("a new show has every seat free, in the screen's order")
    void allSeatsFree() {
        assertEquals(
                List.of("A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4"),
                cinema.availableSeats("S1"));
    }

    @Test
    @DisplayName("booking seats takes them out of the free seats")
    void bookingTakesSeats() {
        cinema.book("S1", List.of("A3", "A4"), "alice");

        List<String> free = cinema.availableSeats("S1");
        assertFalse(free.contains("A3") || free.contains("A4"), "A3 and A4 are booked: " + free);
        assertEquals(10, free.size());
    }

    @Test
    @DisplayName("each booking gets the next id and the price of its seats")
    void idsAndPrices() {
        Booking regular = cinema.book("S1", List.of("A1"), "alice");
        Booking premium = cinema.book("S1", List.of("C1", "C2"), "bob");

        assertEquals("B1", regular.id());
        assertEquals(1200, regular.priceCents());
        assertEquals("B2", premium.id());
        assertEquals(3600, premium.priceCents());
    }

    @Test
    @DisplayName("a request that includes a taken seat is refused, and none of its seats are booked")
    void allOrNothing() {
        cinema.book("S1", List.of("A3", "A4"), "alice");

        assertThrows(SeatUnavailableException.class, () -> cinema.book("S1", List.of("A4", "B4"), "carol"));
        assertTrue(cinema.availableSeats("S1").contains("B4"), "B4 must still be free");
    }

    @Test
    @DisplayName("the same seat in two different shows goes to two customers")
    void seatsBelongToAShow() {
        Booking six = cinema.book("S1", List.of("A1"), "alice");
        Booking nextDay = cinema.book("S4", List.of("A1"), "bob");

        assertEquals("S1", six.showId());
        assertEquals("S4", nextDay.showId());
    }

    @Test
    @DisplayName("booking a show that is not listed is refused")
    void unknownShow() {
        assertThrows(ShowNotFoundException.class, () -> cinema.book("S9", List.of("A1"), "alice"));
    }

    @Test
    @DisplayName("a hold is HELD and keeps its seats until ten minutes from now")
    void holdKeepsSeats() {
        Booking hold = cinema.hold("S1", List.of("A1", "A2"), "alice");

        assertEquals(BookingStatus.HELD, hold.status());
        assertEquals(FIVE_PM.plus(Duration.ofMinutes(10)), hold.expiresAt());
        assertFalse(cinema.availableSeats("S1").contains("A1"), "a held seat is not free");
    }

    @Test
    @DisplayName("a seat under a live hold is refused to another customer")
    void heldSeatIsTaken() {
        cinema.hold("S1", List.of("A1"), "alice");

        assertThrows(SeatUnavailableException.class, () -> cinema.hold("S1", List.of("A1", "A2"), "bob"));
    }

    @Test
    @DisplayName("confirming a hold in time makes it CONFIRMED, and the seat stays taken")
    void confirmInTime() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofMinutes(9));

        assertEquals(BookingStatus.CONFIRMED, cinema.confirm(hold.id()).status());
        clock.advance(Duration.ofHours(1));
        assertFalse(cinema.availableSeats("S1").contains("A1"), "a confirmed seat never comes free on its own");
    }

    @Test
    @DisplayName("a hold that is not confirmed in time expires and frees its seats")
    void holdExpires() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofMinutes(10));

        assertTrue(cinema.availableSeats("S1").contains("A1"), "the expired hold's seat is free again");
        assertEquals(BookingStatus.EXPIRED, cinema.booking(hold.id()).status());
    }

    @Test
    @DisplayName("confirming after the hold ran out is refused with HoldExpiredException")
    void confirmTooLate() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofMinutes(12));

        assertThrows(HoldExpiredException.class, () -> cinema.confirm(hold.id()));
    }

    @Test
    @DisplayName("cancelling a hold frees its seats at once")
    void cancelHold() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");

        assertEquals(BookingStatus.CANCELLED, cinema.cancel(hold.id()).status());
        assertTrue(cinema.availableSeats("S1").contains("A1"), "a cancelled seat is free again");
    }

    @Test
    @DisplayName("book holds and confirms in one step")
    void bookConfirms() {
        Booking booking = cinema.book("S1", List.of("B2"), "dave");

        assertEquals(BookingStatus.CONFIRMED, booking.status());
        assertEquals(BookingStatus.CONFIRMED, cinema.booking(booking.id()).status());
    }
}
