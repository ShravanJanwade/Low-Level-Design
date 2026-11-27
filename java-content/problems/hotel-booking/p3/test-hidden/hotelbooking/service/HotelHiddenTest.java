package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import hotelbooking.ManualClock;
import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.NightlyRates;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel, part 1 rules, hidden cases")
class HotelHiddenTest {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
    private final Hotel hotel = new Hotel(
            Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1), 0, new NightlyRates(RATES), new FlexibleCancellation(), clock);

    @Test
    @DisplayName("roomsLeft is the smallest number free on any one night of the stay")
    void fewestFreeRooms() {
        hotel.book("Asha", RoomType.DOUBLE, Stay.of("2026-12-25", "2026-12-26"));

        assertEquals(new RoomOffer(RoomType.DOUBLE, 1, 36_000), hotel.search(HOLIDAYS).get(1));
    }

    @Test
    @DisplayName("a refused booking changes nothing")
    void refusalChangesNothing() {
        hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        List<RoomOffer> before = hotel.search(Stay.of("2026-12-27", "2026-12-28"));

        assertThrows(NoAvailabilityException.class,
                () -> hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-28")));

        assertEquals(before, hotel.search(Stay.of("2026-12-27", "2026-12-28")));
        assertEquals("B2", hotel.book("Chen", RoomType.DOUBLE, HOLIDAYS).id());
    }

    @Test
    @DisplayName("a stay that starts today can be booked")
    void todayIsFine() {
        Booking booking = hotel.book("Asha", RoomType.SINGLE, Stay.of("2026-12-01", "2026-12-02"));

        assertEquals(8_000, booking.priceCents());
    }

    @Test
    @DisplayName("a room type with no rooms never appears in a search")
    void typeWithoutRooms() {
        Hotel small = new Hotel(Map.of(RoomType.SINGLE, 2), 0, new NightlyRates(RATES), new FlexibleCancellation(), clock);

        assertEquals(List.of(new RoomOffer(RoomType.SINGLE, 2, 24_000)), small.search(HOLIDAYS));
        assertThrows(NoAvailabilityException.class, () -> small.book("Asha", RoomType.SUITE, HOLIDAYS));
    }

    @Test
    @DisplayName("findBooking finds a booking by its id, and nothing for an unknown id")
    void findBooking() {
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        assertEquals(Optional.of(booking), hotel.findBooking("B1"));
        assertTrue(hotel.findBooking("B9").isEmpty());
    }

    @Test
    @DisplayName("a negative room count and a missing or negative rate are rejected")
    void badConfiguration() {
        assertThrows(IllegalArgumentException.class,
                () -> new Hotel(Map.of(RoomType.SINGLE, -1), 0, new NightlyRates(RATES), new FlexibleCancellation(), clock));
        assertThrows(IllegalArgumentException.class,
                () -> new NightlyRates(Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L)));
        assertThrows(IllegalArgumentException.class,
                () -> new NightlyRates(Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, -1L, RoomType.SUITE, 1L)));
    }

    @Test
    @DisplayName("a booking needs the guest's name")
    void guestName() {
        assertThrows(IllegalArgumentException.class, () -> hotel.book(" ", RoomType.SINGLE, HOLIDAYS));
        assertThrows(NullPointerException.class, () -> hotel.book(null, RoomType.SINGLE, HOLIDAYS));
    }

    @Test
    @DisplayName("a search for a stay in the past is refused too")
    void searchInThePast() {
        assertThrows(IllegalArgumentException.class, () -> hotel.search(Stay.of("2026-11-20", "2026-11-22")));
    }
}
