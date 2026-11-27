package dailygrind.espresso;

import java.util.Objects;
import java.util.Optional;

/** Watches the espresso machine's boiler on its own thread until another thread calls stop(). */
public final class TemperatureMonitor implements Runnable {
    private final Sensor sensor;
    private volatile boolean running = true;
    private volatile long readings; // written only by the worker
    private volatile ShiftSummary summary;

    public TemperatureMonitor(Sensor sensor) {
        this.sensor = Objects.requireNonNull(sensor, "sensor");
    }

    /** The worker's loop: every check of running sees the latest write from stop(). */
    @Override
    public void run() {
        long count = 0;
        int highest = 0;
        while (running) {
            highest = Math.max(highest, sensor.celsius());
            count++;
            readings = count;
        }
        summary = new ShiftSummary(count, highest);
    }

    /** A volatile write: it happens-before the worker's next read of running. */
    public void stop() {
        running = false;
    }

    /** One writer, so a volatile long is enough: no update is lost, and every read is fresh. */
    public long readings() {
        return readings;
    }

    /** Safely published: an immutable record behind a volatile reference. */
    public Optional<ShiftSummary> summary() {
        return Optional.ofNullable(summary);
    }
}
