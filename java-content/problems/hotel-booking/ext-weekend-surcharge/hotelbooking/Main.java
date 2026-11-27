package hotelbooking;

import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.Cancellation;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.service.Hotel;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.NightlyRates;
import hotelbooking.strategy.PricingPolicy;
import hotelbooking.strategy.WeekendSurcharge;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/** Runs every part with Friday and Saturday nights 25% dearer: search, book, cancel, then several desks at once. */
public final class Main {
    private static final Map<RoomType, Long> RATES =
            Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L);
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");
    private static final long WEEKEND_PERCENT = 25;
    private static final int DESKS = 3;
    private static final int GUESTS = 6;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));
        PricingPolicy pricing = new WeekendSurcharge(new NightlyRates(RATES), WEEKEND_PERCENT);
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 2, RoomType.SUITE, 1), 0,
                pricing, new FlexibleCancellation(), clock);
        System.out.println("Search " + HOLIDAYS + ": " + offers(hotel));
        Booking asha = tryBook(hotel, "Asha", RoomType.SINGLE).orElseThrow();
        System.out.println(asha.id() + ": Asha, SINGLE, " + dollars(asha.priceCents()));
        tryBook(hotel, "Ben", RoomType.SINGLE)
                .ifPresentOrElse(b -> System.out.println("Ben booked"), () -> System.out.println("Ben is refused: no SINGLE left"));
        clock.advance(Duration.ofDays(9));
        Cancellation cancellation = hotel.cancel(asha.id());
        System.out.println("Asha cancels on 2026-12-10 and gets back " + dollars(cancellation.refundCents()));
        System.out.println("Search again: " + offers(hotel));

        Hotel busy = new Hotel(Map.of(RoomType.SINGLE, 1), 1, new NightlyRates(RATES), new FlexibleCancellation(), clock);
        desksAtOnce(busy);
    }

    /** Six guests at three desks want the one single room, and the overbooking limit allows one more. */
    private static void desksAtOnce(Hotel hotel) throws InterruptedException, ExecutionException {
        List<Callable<Optional<Booking>>> guests = new ArrayList<>();
        for (int i = 1; i <= GUESTS; i++) {
            String guest = "Guest " + i;
            guests.add(() -> tryBook(hotel, guest, RoomType.SINGLE));
        }
        ExecutorService desks = Executors.newFixedThreadPool(DESKS);
        Set<String> ids = new HashSet<>();
        int refused = 0;
        try {
            for (Future<Optional<Booking>> result : desks.invokeAll(guests)) {
                Optional<Booking> booking = result.get();
                booking.ifPresent(b -> ids.add(b.id()));
                refused += booking.isPresent() ? 0 : 1;
            }
        } finally {
            desks.shutdown();
            desks.awaitTermination(5, TimeUnit.SECONDS);
        }
        System.out.println(GUESTS + " guests at " + DESKS + " desks, 1 single room with an overbooking limit of 1: "
                + ids.size() + " booked with different ids, " + refused + " refused");
    }

    private static Optional<Booking> tryBook(Hotel hotel, String guest, RoomType type) {
        try {
            return Optional.of(hotel.book(guest, type, HOLIDAYS));
        } catch (NoAvailabilityException full) {
            return Optional.empty();
        }
    }

    private static String offers(Hotel hotel) {
        return hotel.search(HOLIDAYS).stream().map(Main::describe).collect(Collectors.joining(", "));
    }

    private static String describe(RoomOffer offer) {
        return offer.type() + " (" + offer.roomsLeft() + " left) " + dollars(offer.priceCents());
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
