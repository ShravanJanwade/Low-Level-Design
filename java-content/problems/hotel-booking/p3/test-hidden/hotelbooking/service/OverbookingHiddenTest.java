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
import hotelbooking.strategy.PricingPolicy;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel, part 3: overbooking, hidden cases")
class OverbookingHiddenTest {
    private static final PricingPolicy TEN_DOLLARS_A_NIGHT = (type, stay) -> 1_000L * stay.nightCount();
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Test
    @DisplayName("a negative overbooking limit is rejected")
    void negativeLimit() {
        assertThrows(IllegalArgumentException.class,
                () -> new Hotel(Map.of(RoomType.SINGLE, 1), -1, TEN_DOLLARS_A_NIGHT, new FlexibleCancellation(), clock));
    }

    @Test
    @DisplayName("cancelling one of the overbooked rooms lets the hotel sell it again")
    void cancelFreesASoldRoom() {
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1), 1, TEN_DOLLARS_A_NIGHT, new FlexibleCancellation(), clock);
        Booking first = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        hotel.book("Ben", RoomType.SINGLE, HOLIDAYS);

        hotel.cancel(first.id());

        assertEquals("B3", hotel.book("Chen", RoomType.SINGLE, HOLIDAYS).id());
        assertThrows(NoAvailabilityException.class, () -> hotel.book("Dara", RoomType.SINGLE, HOLIDAYS));
    }

    @Test
    @DisplayName("the limit applies to each night separately")
    void limitPerNight() {
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1), 1, TEN_DOLLARS_A_NIGHT, new FlexibleCancellation(), clock);
        hotel.book("Asha", RoomType.SINGLE, Stay.of("2026-12-24", "2026-12-26"));
        hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-25", "2026-12-27"));

        assertEquals(List.of(new RoomOffer(RoomType.SINGLE, 1, 1_000)), hotel.search(Stay.of("2026-12-24", "2026-12-25")));
        assertThrows(NoAvailabilityException.class,
                () -> hotel.book("Chen", RoomType.SINGLE, Stay.of("2026-12-25", "2026-12-26")));
    }
}
