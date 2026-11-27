package dailygrind.espresso;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("TemperatureMonitor")
class MonitorTest {
    /** The worker of the previous repeated run; a stuck one fails the next run instead of piling up. */
    private static Thread previousWorker;

    @Test
    @DisplayName("a monitor stopped before its worker starts takes no readings")
    void stoppedBeforeStart() {
        TemperatureMonitor monitor = new TemperatureMonitor(new LimitedSensor());

        monitor.stop();
        monitor.run();

        assertEquals(0, monitor.readings());
        assertEquals(Optional.of(new ShiftSummary(0, 0)), monitor.summary());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("the worker stops within a second of stop() being called from another thread")
    void stopsPromptly() throws InterruptedException {
        CountingSensor sensor = new CountingSensor();
        TemperatureMonitor monitor = new TemperatureMonitor(sensor);
        Thread worker = startWorker(monitor);
        try {
            waitUntil(() -> sensor.reads.get() >= 1_000, "the worker should start taking readings");

            monitor.stop();
            worker.join(1_000);

            assertFalse(worker.isAlive(), "the worker kept reading after stop(); can it see the change?");
            assertTrue(monitor.summary().isPresent(), "a stopped worker publishes its summary");
        } finally {
            sensor.unplugged = true;
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("while the worker runs, another thread sees its count go up, and no summary yet")
    void countVisibleWhileRunning() throws InterruptedException {
        CountingSensor sensor = new CountingSensor();
        TemperatureMonitor monitor = new TemperatureMonitor(sensor);
        Thread worker = startWorker(monitor);
        try {
            waitUntil(() -> monitor.readings() >= 100, "another thread should see the count go up");

            assertEquals(Optional.empty(), monitor.summary(), "the summary comes only after the worker stops");
        } finally {
            monitor.stop();
            worker.join(1_000);
            sensor.unplugged = true;
        }
    }

    /** Starts a daemon worker, unless the previous run's worker is still going. */
    static Thread startWorker(TemperatureMonitor monitor) {
        if (previousWorker != null && previousWorker.isAlive()) {
            fail("An earlier run's worker never stopped: make the flag volatile.");
        }
        Thread worker = new Thread(monitor);
        worker.setDaemon(true);
        worker.start();
        previousWorker = worker;
        return worker;
    }

    /** Counts how often the worker reads it (90 to 94 degrees); once unplugged, every read throws. */
    static final class CountingSensor implements Sensor {
        final AtomicLong reads = new AtomicLong();
        volatile boolean unplugged;

        @Override
        public int celsius() {
            if (unplugged) {
                throw new IllegalStateException("the sensor was unplugged: this test is over");
            }
            return 90 + (int) (reads.incrementAndGet() % 5);
        }
    }

    /** For calls to run() on the test thread: a worker that ignores stop() fails here instead of looping. */
    static final class LimitedSensor implements Sensor {
        private int reads;

        @Override
        public int celsius() {
            if (++reads > 1_000) {
                throw new IllegalStateException("run() kept reading after stop() was called");
            }
            return 93;
        }
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
