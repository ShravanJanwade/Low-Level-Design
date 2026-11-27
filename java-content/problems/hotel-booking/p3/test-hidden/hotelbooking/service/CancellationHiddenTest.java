package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import hotelbooking.ManualClock;
import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.BookingStatus;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.CancellationPolicy;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.NightlyRates;
import hotelbooking.strategy.PricingPolicy;
import hotelbooking.strategy.StrictCancellation;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel, part 2, hidden cases")
class CancellationHiddenTest {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");
    private static final Map<RoomType, Integer> ROOMS = Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Test
    @DisplayName("strict cancellation exactly seven days before check-in still refunds half")
    void strictExactlyAWeek() {
        Booking booking = new Booking("B1", "Asha", RoomType.SINGLE, HOLIDAYS, 24_000);

        assertEquals(12_000, new StrictCancellation().refundCents(booking, LocalDate.parse("2026-12-17")));
        assertEquals(0, new StrictCancellation().refundCents(booking, LocalDate.parse("2026-12-18")));
    }

    @Test
    @DisplayName("half of an odd price is rounded down to the cent")
    void halfOfAnOddPrice() {
        Booking booking = new Booking("B1", "Asha", RoomType.SINGLE, HOLIDAYS, 999);

        assertEquals(499, new StrictCancellation().refundCents(booking, LocalDate.parse("2026-12-01")));
    }

    @Test
    @DisplayName("a stay that is already over cannot be cancelled")
    void stayIsOver() {
        Hotel hotel = new Hotel(ROOMS, 0, new NightlyRates(RATES), new FlexibleCancellation(), clock);
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        clock.advance(Duration.ofDays(26));

        assertThrows(IllegalStateException.class, () -> hotel.cancel(booking.id()));
        assertEquals(BookingStatus.CONFIRMED, hotel.findBooking(booking.id()).orElseThrow().status());
    }

    @Test
    @DisplayName("a booking cancelled during the stay frees the nights that are left")
    void cancelDuringTheStay() {
        Hotel hotel = new Hotel(ROOMS, 0, new NightlyRates(RATES), new FlexibleCancellation(), clock);
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        clock.advance(Duration.ofDays(24));

        assertEquals(0, hotel.cancel(booking.id()).refundCents());
        assertEquals("B2", hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-25", "2026-12-27")).id());
    }

    @Test
    @DisplayName("a refund larger than the price is refused, and the booking stays confirmed")
    void refundTooLarge() {
        CancellationPolicy generous = (booking, today) -> booking.priceCents() + 1;
        Hotel hotel = new Hotel(ROOMS, 0, new NightlyRates(RATES), generous, clock);
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        assertThrows(IllegalStateException.class, () -> hotel.cancel(booking.id()));
        assertEquals(BookingStatus.CONFIRMED, hotel.findBooking(booking.id()).orElseThrow().status());
        assertThrows(NoAvailabilityException.class, () -> hotel.book("Ben", RoomType.SINGLE, HOLIDAYS));
    }

    @Test
    @DisplayName("cancelling one booking leaves the others in place")
    void othersStay() {
        PricingPolicy flat = (type, stay) -> 1_000;
        Hotel hotel = new Hotel(ROOMS, 0, flat, new FlexibleCancellation(), clock);
        Booking first = hotel.book("Asha", RoomType.DOUBLE, HOLIDAYS);
        hotel.book("Ben", RoomType.DOUBLE, HOLIDAYS);

        hotel.cancel(first.id());

        assertEquals(BookingStatus.CONFIRMED, hotel.findBooking("B2").orElseThrow().status());
        hotel.book("Chen", RoomType.DOUBLE, HOLIDAYS);
        assertThrows(NoAvailabilityException.class, () -> hotel.book("Dara", RoomType.DOUBLE, HOLIDAYS));
    }

    @Test
    @DisplayName("a hotel needs a cancellation policy")
    void policyRequired() {
        assertThrows(NullPointerException.class, () -> new Hotel(ROOMS, 0, new NightlyRates(RATES), null, clock));
    }
}
