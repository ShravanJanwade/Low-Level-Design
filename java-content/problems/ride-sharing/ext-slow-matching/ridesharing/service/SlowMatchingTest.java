package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.ManualClock;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.NearestDriverMatcher;

@DisplayName("RideService with a slow matcher")
class SlowMatchingTest {
    @Test
    @DisplayName("a second rider is matched while the first rider's match is still being chosen")
    void matchingRunsOutsideTheLock() throws InterruptedException {
        SlowFirstMatcher matcher = new SlowFirstMatcher();
        RideService rides = new RideService(matcher, (freeDrivers, busyDrivers) -> 100,
                new Tariff(250, 100, 20), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
        rides.addDriver("D1", new Location(0, 0));
        rides.addDriver("D2", new Location(3, 0));
        AtomicReference<Trip> first = new AtomicReference<>();
        Thread slow = new Thread(() -> first.set(rides.requestRide("R1", new Location(0, 0), new Location(5, 5))));
        slow.setDaemon(true);
        slow.start();
        assertTrue(matcher.firstCallArrived.await(2, TimeUnit.SECONDS), "R1 should be choosing a driver");

        Trip second = rides.requestRide("R2", new Location(0, 0), new Location(6, 6));
        matcher.release();
        slow.join(2000);

        assertFalse(slow.isAlive(), "R1's request should finish once its matcher answers");
        assertEquals("D1", second.driverId(), "R2 claimed D1 while R1 was still choosing");
        assertEquals("D2", first.get().driverId(), "R1 found D1 taken and chose again");
    }

    /** Holds the first call inside match until the test releases it; later calls choose at once. */
    private static final class SlowFirstMatcher implements MatchingStrategy {
        private final MatchingStrategy chooser = new NearestDriverMatcher();
        private final AtomicBoolean first = new AtomicBoolean(true);
        private final CountDownLatch firstCallArrived = new CountDownLatch(1);
        private final CountDownLatch released = new CountDownLatch(1);

        @Override
        public Optional<Driver> match(Location pickup, List<Driver> freeDrivers) {
            Optional<Driver> choice = chooser.match(pickup, freeDrivers);
            if (first.compareAndSet(true, false)) {
                firstCallArrived.countDown();
                try {
                    released.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return choice;
        }

        void release() {
            released.countDown();
        }
    }
}
