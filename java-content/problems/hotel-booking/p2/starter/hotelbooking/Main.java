package hotelbooking;

import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.Cancellation;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.service.Hotel;
import hotelbooking.strategy.CancellationPolicy;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.NightlyRates;
import hotelbooking.strategy.StrictCancellation;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/** Runs parts 1 and 2: searching and booking over the holidays, then cancellations under two policies. */
public final class Main {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Map<RoomType, Integer> ROOMS = Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
        Hotel hotel = hotel(new FlexibleCancellation(), clock);
        Stay holidays = Stay.of("2026-12-24", "2026-12-27");
        System.out.println("Flexible cancellation. Search " + holidays + ": " + offers(hotel, holidays));
        Booking asha = book(hotel, "Asha", RoomType.SINGLE, holidays).orElseThrow();
        book(hotel, "Chen", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-28"));

        clock.advance(Duration.ofDays(9));
        cancel(hotel, asha, clock);
        Booking chen = book(hotel, "Chen", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-28")).orElseThrow();
        clock.advance(Duration.ofDays(16));
        cancel(hotel, chen, clock);

        ManualClock strictClock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
        Hotel strict = hotel(new StrictCancellation(), strictClock);
        System.out.println("Strict cancellation, another hotel:");
        Booking early = book(strict, "Dara", RoomType.SUITE, holidays).orElseThrow();
        Booking late = book(strict, "Eli", RoomType.DOUBLE, holidays).orElseThrow();
        strictClock.advance(Duration.ofDays(10));
        cancel(strict, early, strictClock);
        strictClock.advance(Duration.ofDays(10));
        cancel(strict, late, strictClock);
    }

    private static Hotel hotel(CancellationPolicy policy, ManualClock clock) {
        return new Hotel(ROOMS, new NightlyRates(RATES), policy, clock);
    }

    private static Optional<Booking> book(Hotel hotel, String guest, RoomType type, Stay stay) {
        try {
            Booking booking = hotel.book(guest, type, stay);
            System.out.println(booking.id() + ": " + guest + ", " + type + ", " + stay + ", " + dollars(booking.priceCents()));
            return Optional.of(booking);
        } catch (NoAvailabilityException full) {
            System.out.println("Refused " + guest + ": " + full.getMessage());
            return Optional.empty();
        }
    }

    private static void cancel(Hotel hotel, Booking booking, ManualClock clock) {
        Cancellation cancellation = hotel.cancel(booking.id());
        System.out.println(LocalDate.ofInstant(clock.instant(), clock.getZone()) + ": " + booking.guest() + " cancels "
                + booking.id() + " (" + dollars(booking.priceCents()) + ") and gets back " + dollars(cancellation.refundCents()));
    }

    private static String offers(Hotel hotel, Stay stay) {
        return hotel.search(stay).stream().map(Main::describe).collect(Collectors.joining(", "));
    }

    private static String describe(RoomOffer offer) {
        return offer.type() + " (" + offer.roomsLeft() + " left) " + dollars(offer.priceCents());
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
