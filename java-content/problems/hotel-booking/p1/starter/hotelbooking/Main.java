package hotelbooking;

import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.service.Hotel;
import hotelbooking.strategy.NightlyRates;
import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;

/** Runs part 1: a small hotel searched and booked over the holidays, with a full night refused. */
public final class Main {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1),
                new NightlyRates(RATES), clock);
        Stay holidays = Stay.of("2026-12-24", "2026-12-27");
        printSearch(hotel, holidays);
        book(hotel, "Asha", RoomType.SINGLE, holidays);
        book(hotel, "Ben", RoomType.SUITE, Stay.of("2026-12-26", "2026-12-28"));
        book(hotel, "Chen", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-28"));
        book(hotel, "Dara", RoomType.SINGLE, Stay.of("2026-12-27", "2026-12-29"));
        printSearch(hotel, holidays);
    }

    private static void book(Hotel hotel, String guest, RoomType type, Stay stay) {
        try {
            Booking booking = hotel.book(guest, type, stay);
            System.out.println(booking.id() + ": " + guest + ", " + type + ", " + stay + ", " + dollars(booking.priceCents()));
        } catch (NoAvailabilityException full) {
            System.out.println("Refused " + guest + ": " + full.getMessage());
        }
    }

    private static void printSearch(Hotel hotel, Stay stay) {
        String offers = hotel.search(stay).stream()
                .map(Main::describe)
                .collect(Collectors.joining(", "));
        System.out.println("Search " + stay + ": " + (offers.isEmpty() ? "nothing free" : offers));
    }

    private static String describe(RoomOffer offer) {
        return offer.type() + " (" + offer.roomsLeft() + " left) " + dollars(offer.priceCents());
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
