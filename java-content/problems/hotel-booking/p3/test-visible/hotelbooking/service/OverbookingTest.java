package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import hotelbooking.ManualClock;
import hotelbooking.exception.NoAvailabilityException;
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

@DisplayName("Hotel, part 3: overbooking limits")
class OverbookingTest {
    private static final PricingPolicy TEN_DOLLARS_A_NIGHT = (type, stay) -> 1_000L * stay.nightCount();
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Test
    @DisplayName("an overbooking limit lets each room type sell that many extra rooms per night")
    void extraRooms() {
        Hotel hotel = hotel(Map.of(RoomType.SINGLE, 1), 1);

        hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);
        hotel.book("Ben", RoomType.SINGLE, HOLIDAYS);

        assertThrows(NoAvailabilityException.class, () -> hotel.book("Chen", RoomType.SINGLE, HOLIDAYS));
    }

    @Test
    @DisplayName("a room type with no rooms is never sold, whatever the limit")
    void noRoomsNoOverbooking() {
        Hotel hotel = hotel(Map.of(RoomType.SINGLE, 1), 2);

        assertThrows(NoAvailabilityException.class, () -> hotel.book("Asha", RoomType.SUITE, HOLIDAYS));
    }

    @Test
    @DisplayName("search counts the extra rooms among the rooms left")
    void searchShowsExtraRooms() {
        Hotel hotel = hotel(Map.of(RoomType.DOUBLE, 2), 1);
        hotel.book("Asha", RoomType.DOUBLE, HOLIDAYS);

        assertEquals(List.of(new RoomOffer(RoomType.DOUBLE, 2, 3_000)), hotel.search(HOLIDAYS));
    }

    private Hotel hotel(Map<RoomType, Integer> rooms, int overbookingLimit) {
        return new Hotel(rooms, overbookingLimit, TEN_DOLLARS_A_NIGHT, new FlexibleCancellation(), clock);
    }
}
