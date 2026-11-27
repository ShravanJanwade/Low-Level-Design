package dailygrind.espresso;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("TemperatureMonitor, hidden cases")
class MonitorHiddenTest {
    /** The worker of the previous repeated run; a stuck one fails the next run instead of piling up. */
    private static Thread previousWorker;

    @Test
    @DisplayName("calling stop() twice is harmless")
    void stopTwice() {
        TemperatureMonitor monitor = new TemperatureMonitor(new LimitedSensor());

        monitor.stop();
        monitor.stop();
        monitor.run();

        assertEquals(0, monitor.readings());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("after the worker stops, the summary counts every reading and holds the highest temperature")
    void summaryAfterStop() throws InterruptedException {
        if (previousWorker != null && previousWorker.isAlive()) {
            fail("An earlier run's worker never stopped: make the flag volatile.");
        }
        RecordingSensor sensor = new RecordingSensor();
        TemperatureMonitor monitor = new TemperatureMonitor(sensor);
        Thread worker = new Thread(monitor);
        worker.setDaemon(true);
        worker.start();
        previousWorker = worker;
        try {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (sensor.reads.get() < 1_000) {
                if (System.nanoTime() > deadline) {
                    fail("the worker should start taking readings");
                }
                Thread.sleep(1);
            }

            monitor.stop();
            worker.join(1_000);

            assertFalse(worker.isAlive(), "the worker kept reading after stop()");
            ShiftSummary summary = monitor.summary().orElseThrow();
            assertEquals(sensor.reads.get(), summary.readings(), "one reading for every sensor read");
            assertEquals(sensor.reads.get(), monitor.readings());
            assertEquals(sensor.highest.get(), summary.highestCelsius());
        } finally {
            sensor.unplugged = true;
        }
    }

    /** Remembers how often it was read and its highest value; once unplugged, every read throws. */
    private static final class RecordingSensor implements Sensor {
        final AtomicLong reads = new AtomicLong();
        final AtomicInteger highest = new AtomicInteger();
        volatile boolean unplugged;

        @Override
        public int celsius() {
            if (unplugged) {
                throw new IllegalStateException("the sensor was unplugged: this test is over");
            }
            int celsius = 90 + (int) (reads.incrementAndGet() % 7);
            highest.accumulateAndGet(celsius, Math::max);
            return celsius;
        }
    }

    /** For calls to run() on the test thread: a worker that ignores stop() fails here instead of looping. */
    private static final class LimitedSensor implements Sensor {
        private int reads;

        @Override
        public int celsius() {
            if (++reads > 1_000) {
                throw new IllegalStateException("run() kept reading after stop() was called");
            }
            return 93;
        }
    }
}
