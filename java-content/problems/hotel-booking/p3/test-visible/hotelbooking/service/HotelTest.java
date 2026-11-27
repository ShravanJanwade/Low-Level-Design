package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel, part 1 rules")
class HotelTest {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
    private final Hotel hotel = new Hotel(
            Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1), 0, new NightlyRates(RATES), new FlexibleCancellation(), clock);

    @Test
    @DisplayName("search lists every room type with a free room, in order, with the price of the whole stay")
    void search() {
        assertEquals(List.of(
                new RoomOffer(RoomType.SINGLE, 1, 24_000),
                new RoomOffer(RoomType.DOUBLE, 2, 36_000),
                new RoomOffer(RoomType.SUITE, 1, 75_000)), hotel.search(HOLIDAYS));
    }

    @Test
    @DisplayName("a booking takes one room of its type for every night of the stay")
    void bookingTakesARoom() {
        hotel.book("Asha", RoomType.DOUBLE, HOLIDAYS);

        assertEquals(new RoomOffer(RoomType.DOUBLE, 1, 36_000), hotel.search(HOLIDAYS).get(1));
        assertEquals(new RoomOffer(RoomType.DOUBLE, 2, 12_000), hotel.search(Stay.of("2026-12-27", "2026-12-28")).get(1));
    }

    @Test
    @DisplayName("a stay that needs a full night is refused with NoAvailabilityException")
    void fullNight() {
        hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        assertThrows(NoAvailabilityException.class,
                () -> hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-28")));
    }

    @Test
    @DisplayName("a stay may start on the day another one checks out")
    void checkOutDayIsFree() {
        hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        Booking next = hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-27", "2026-12-29"));

        assertEquals(Stay.of("2026-12-27", "2026-12-29"), next.stay());
    }

    @Test
    @DisplayName("search leaves out a room type that is full on any night of the stay")
    void searchSkipsFullTypes() {
        hotel.book("Asha", RoomType.SINGLE, Stay.of("2026-12-25", "2026-12-26"));

        List<RoomType> types = hotel.search(HOLIDAYS).stream().map(RoomOffer::type).toList();

        assertEquals(List.of(RoomType.DOUBLE, RoomType.SUITE), types);
    }

    @Test
    @DisplayName("bookings get the ids B1, B2 and so on, and the price the pricing policy gives")
    void idsAndPrices() {
        Booking first = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        Booking second = hotel.book("Ben", RoomType.SUITE, HOLIDAYS);

        assertEquals("B1", first.id());
        assertEquals("B2", second.id());
        assertEquals(24_000, first.priceCents());
        assertEquals("Ben", second.guest());
    }

    @Test
    @DisplayName("a stay that starts before today is refused")
    void noStaysInThePast() {
        assertThrows(IllegalArgumentException.class,
                () -> hotel.book("Asha", RoomType.SINGLE, Stay.of("2026-11-30", "2026-12-02")));
    }

    @Test
    @DisplayName("NightlyRates charges every night at the room type's rate")
    void nightlyRates() {
        assertEquals(75_000, new NightlyRates(RATES).priceCents(RoomType.SUITE, HOLIDAYS));
    }
}
