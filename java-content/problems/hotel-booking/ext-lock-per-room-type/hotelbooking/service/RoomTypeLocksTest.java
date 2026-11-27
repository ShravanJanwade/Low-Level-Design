package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import hotelbooking.ManualClock;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.PricingPolicy;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Hotel with a lock per room type")
class RoomTypeLocksTest {
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Test
    @DisplayName("a desk selling a double does not wait for a desk that is still pricing a single")
    void typesDoNotWait() throws InterruptedException {
        CountDownLatch pricingSingle = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        PricingPolicy slowSingles = (type, stay) -> {
            if (type == RoomType.SINGLE) {
                pricingSingle.countDown();
                awaitQuietly(release);
            }
            return 1_000L * stay.nightCount();
        };
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1, RoomType.DOUBLE, 1), 0, slowSingles, (b, today) -> 0, clock);

        Thread singleDesk = startDesk(() -> hotel.book("Asha", RoomType.SINGLE, HOLIDAYS));
        try {
            assertTrue(pricingSingle.await(5, TimeUnit.SECONDS), "the single desk should be pricing its stay");
            Thread doubleDesk = startDesk(() -> hotel.book("Ben", RoomType.DOUBLE, HOLIDAYS));
            doubleDesk.join(2_000);
            assertFalse(doubleDesk.isAlive(), "the double desk waited for the lock of the single rooms");
        } finally {
            release.countDown();
            singleDesk.join(2_000);
        }

        assertEquals("Ben", hotel.findBooking("B1").orElseThrow().guest());
        assertEquals("Asha", hotel.findBooking("B2").orElseThrow().guest());
    }

    private static Thread startDesk(Runnable work) {
        Thread desk = new Thread(work);
        desk.setDaemon(true);
        desk.start();
        return desk;
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
