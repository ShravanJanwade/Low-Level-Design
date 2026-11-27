package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import hotelbooking.ManualClock;
import hotelbooking.exception.BookingNotFoundException;
import hotelbooking.model.Booking;
import hotelbooking.model.BookingStatus;
import hotelbooking.model.Cancellation;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.CancellationPolicy;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.NightlyRates;
import hotelbooking.strategy.StrictCancellation;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel, part 2: cancellations")
class CancellationTest {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Test
    @DisplayName("cancelling frees the booking's nights for the next guest")
    void cancellingFreesTheRoom() {
        Hotel hotel = hotel(new FlexibleCancellation());
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        hotel.cancel(booking.id());

        assertEquals("B2", hotel.book("Ben", RoomType.SINGLE, HOLIDAYS).id());
    }

    @Test
    @DisplayName("flexible cancellation refunds the whole price before the check-in day")
    void flexibleBeforeCheckIn() {
        Hotel hotel = hotel(new FlexibleCancellation());
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        clock.advance(Duration.ofDays(22));

        Cancellation cancellation = hotel.cancel(booking.id());

        assertEquals(new Cancellation("B1", 24_000), cancellation);
    }

    @Test
    @DisplayName("flexible cancellation refunds nothing from the check-in day on")
    void flexibleOnCheckInDay() {
        Hotel hotel = hotel(new FlexibleCancellation());
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        clock.advance(Duration.ofDays(23));

        assertEquals(0, hotel.cancel(booking.id()).refundCents());
    }

    @Test
    @DisplayName("strict cancellation refunds half the price a week or more before check-in")
    void strictEarly() {
        Hotel hotel = hotel(new StrictCancellation());
        Booking booking = hotel.book("Asha", RoomType.DOUBLE, HOLIDAYS);

        assertEquals(18_000, hotel.cancel(booking.id()).refundCents());
    }

    @Test
    @DisplayName("strict cancellation refunds nothing less than a week before check-in")
    void strictLate() {
        Hotel hotel = hotel(new StrictCancellation());
        Booking booking = hotel.book("Asha", RoomType.DOUBLE, HOLIDAYS);
        clock.advance(Duration.ofDays(17));

        assertEquals(0, hotel.cancel(booking.id()).refundCents());
    }

    @Test
    @DisplayName("a cancelled booking shows CANCELLED and cannot be cancelled again")
    void cancelTwice() {
        Hotel hotel = hotel(new FlexibleCancellation());
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        hotel.cancel(booking.id());

        assertEquals(BookingStatus.CANCELLED, hotel.findBooking("B1").orElseThrow().status());
        assertThrows(IllegalStateException.class, () -> hotel.cancel("B1"));
    }

    @Test
    @DisplayName("an unknown booking id throws BookingNotFoundException")
    void unknownBooking() {
        Hotel hotel = hotel(new FlexibleCancellation());

        assertThrows(BookingNotFoundException.class, () -> hotel.cancel("B7"));
    }

    private Hotel hotel(CancellationPolicy policy) {
        return new Hotel(Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1), 0, new NightlyRates(RATES), policy, clock);
    }
}
