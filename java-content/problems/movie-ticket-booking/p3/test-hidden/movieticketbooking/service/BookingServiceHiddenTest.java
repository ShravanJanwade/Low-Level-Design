package movieticketbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.ManualClock;
import movieticketbooking.exception.BookingNotFoundException;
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

@DisplayName("BookingService, parts 1 and 2, hidden cases")
class BookingServiceHiddenTest {
    private static final Movie DUNE = new Movie("Dune: Part Two", 166);
    private static final Screen ONE = Screen.of("Screen 1", 3, 4, 1);
    private static final LocalDateTime SIX_PM = LocalDateTime.parse("2026-03-06T18:00");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-06T17:00:00Z"));
    private final BookingService cinema = new BookingService(
            new SeatTypePricing(Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L)), clock);

    BookingServiceHiddenTest() {
        cinema.addShow(new Show("S1", DUNE, ONE, SIX_PM));
    }

    @Test
    @DisplayName("a show id cannot be listed twice")
    void duplicateShow() {
        assertThrows(IllegalArgumentException.class, () -> cinema.addShow(new Show("S1", DUNE, ONE, SIX_PM.plusHours(3))));
    }

    @Test
    @DisplayName("a seat that is not on the screen is refused")
    void unknownSeat() {
        assertThrows(IllegalArgumentException.class, () -> cinema.book("S1", List.of("A1", "Z9"), "alice"));
        assertEquals(12, cinema.availableSeats("S1").size());
    }

    @Test
    @DisplayName("a seat listed twice is refused")
    void seatTwice() {
        assertThrows(IllegalArgumentException.class, () -> cinema.hold("S1", List.of("A1", "A1"), "alice"));
    }

    @Test
    @DisplayName("a booking with no seats is refused")
    void noSeats() {
        assertThrows(IllegalArgumentException.class, () -> cinema.hold("S1", List.of(), "alice"));
    }

    @Test
    @DisplayName("a booking needs a customer")
    void blankCustomer() {
        assertThrows(IllegalArgumentException.class, () -> cinema.book("S1", List.of("A1"), " "));
    }

    @Test
    @DisplayName("a refused booking uses up no id")
    void refusalKeepsIds() {
        assertThrows(IllegalArgumentException.class, () -> cinema.book("S1", List.of("Z9"), "alice"));

        assertEquals("B1", cinema.book("S1", List.of("A1"), "alice").id());
    }

    @Test
    @DisplayName("the refusal names every seat that is already taken")
    void refusalNamesSeats() {
        cinema.book("S1", List.of("A3", "A4"), "alice");

        SeatUnavailableException refused = assertThrows(
                SeatUnavailableException.class, () -> cinema.hold("S1", List.of("A2", "A3", "A4"), "bob"));
        assertTrue(refused.getMessage().contains("A3") && refused.getMessage().contains("A4"), refused.getMessage());
        assertTrue(cinema.availableSeats("S1").contains("A2"), "A2 must still be free");
    }

    @Test
    @DisplayName("asking for the free seats of a show that is not listed is refused")
    void unknownShowSeats() {
        assertThrows(ShowNotFoundException.class, () -> cinema.availableSeats("S9"));
    }

    @Test
    @DisplayName("searching for a movie with no shows finds nothing")
    void unknownMovie() {
        assertEquals(List.of(), cinema.searchShows("Oppenheimer", LocalDate.parse("2026-03-06")));
    }

    @Test
    @DisplayName("shows that start at the same time are sorted by id")
    void sameTimeSortedById() {
        cinema.addShow(new Show("S3", DUNE, ONE, SIX_PM.plusHours(3)));
        cinema.addShow(new Show("S2", DUNE, ONE, SIX_PM.plusHours(3)));

        List<Show> shows = cinema.searchShows("dune: part two", LocalDate.parse("2026-03-06"));

        assertEquals(List.of("S1", "S2", "S3"), shows.stream().map(Show::id).toList());
    }

    @Test
    @DisplayName("a booking keeps its seats in the order asked and records the show and the customer")
    void bookingDetails() {
        Booking booking = cinema.book("S1", List.of("C2", "A1"), "alice");

        assertEquals(List.of("C2", "A1"), booking.seatIds());
        assertEquals(3000, booking.priceCents());
        assertEquals("S1", booking.showId());
        assertEquals("alice", booking.customer());
    }

    @Test
    @DisplayName("changing the seat list after booking changes nothing")
    void copiesSeatList() {
        List<String> seats = new ArrayList<>(List.of("A1", "A2"));
        Booking booking = cinema.book("S1", seats, "alice");
        seats.add("A3");

        assertEquals(List.of("A1", "A2"), booking.seatIds());
        assertTrue(cinema.availableSeats("S1").contains("A3"), "A3 was never booked");
    }

    @Test
    @DisplayName("the price comes from the pricing policy the service was given")
    void usesItsPricingPolicy() {
        BookingService flatRate = new BookingService((show, seats) -> 999L * seats.size(), clock);
        flatRate.addShow(new Show("S1", DUNE, ONE, SIX_PM));

        assertEquals(1998, flatRate.hold("S1", List.of("A1", "C1"), "alice").priceCents());
    }

    @Test
    @DisplayName("a hold still counts a second before ten minutes and has expired at ten minutes exactly")
    void expiryBoundary() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");

        clock.advance(Duration.ofMinutes(10).minusSeconds(1));
        assertFalse(cinema.availableSeats("S1").contains("A1"), "the hold still counts");
        assertEquals(BookingStatus.HELD, cinema.booking(hold.id()).status());

        clock.advance(Duration.ofSeconds(1));
        assertTrue(cinema.availableSeats("S1").contains("A1"), "the hold has expired");
        assertEquals(BookingStatus.EXPIRED, cinema.booking(hold.id()).status());
    }

    @Test
    @DisplayName("an expired hold's seats go to the next customer, and the old hold cannot be confirmed")
    void expiredSeatsGoToSomeoneElse() {
        Booking alice = cinema.hold("S1", List.of("A1", "A2"), "alice");
        clock.advance(Duration.ofMinutes(11));
        Booking bob = cinema.hold("S1", List.of("A2", "A3"), "bob");

        assertThrows(HoldExpiredException.class, () -> cinema.confirm(alice.id()));
        assertEquals(BookingStatus.HELD, cinema.booking(bob.id()).status());
        assertFalse(cinema.availableSeats("S1").contains("A2"), "A2 now belongs to bob's hold");
        assertTrue(cinema.availableSeats("S1").contains("A1"), "A1 went back on sale");
    }

    @Test
    @DisplayName("a confirmed booking never expires")
    void confirmedNeverExpires() {
        Booking booking = cinema.book("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofDays(1));

        assertEquals(BookingStatus.CONFIRMED, cinema.booking(booking.id()).status());
        assertFalse(cinema.availableSeats("S1").contains("A1"));
    }

    @Test
    @DisplayName("a confirmed booking can be cancelled, and its seats go back on sale")
    void cancelConfirmed() {
        Booking booking = cinema.book("S1", List.of("A1"), "alice");

        assertEquals(BookingStatus.CANCELLED, cinema.cancel(booking.id()).status());
        assertEquals("B2", cinema.hold("S1", List.of("A1"), "bob").id());
    }

    @Test
    @DisplayName("confirming a booking twice is refused")
    void confirmTwice() {
        Booking booking = cinema.book("S1", List.of("A1"), "alice");

        assertThrows(IllegalStateException.class, () -> cinema.confirm(booking.id()));
    }

    @Test
    @DisplayName("confirming a cancelled booking is refused")
    void confirmCancelled() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        cinema.cancel(hold.id());

        assertThrows(IllegalStateException.class, () -> cinema.confirm(hold.id()));
    }

    @Test
    @DisplayName("cancelling a hold whose time is up is refused, because it has already expired")
    void cancelExpired() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofMinutes(10));

        assertThrows(IllegalStateException.class, () -> cinema.cancel(hold.id()));
        assertEquals(BookingStatus.EXPIRED, cinema.booking(hold.id()).status());
    }

    @Test
    @DisplayName("cancelling a booking twice is refused")
    void cancelTwice() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        cinema.cancel(hold.id());

        assertThrows(IllegalStateException.class, () -> cinema.cancel(hold.id()));
    }

    @Test
    @DisplayName("an unknown booking id is refused")
    void unknownBooking() {
        assertThrows(BookingNotFoundException.class, () -> cinema.confirm("B9"));
        assertThrows(BookingNotFoundException.class, () -> cinema.cancel("B9"));
        assertThrows(BookingNotFoundException.class, () -> cinema.booking("B9"));
    }
}
