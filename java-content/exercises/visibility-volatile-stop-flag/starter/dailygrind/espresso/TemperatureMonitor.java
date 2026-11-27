package dailygrind.espresso;

import java.util.Objects;
import java.util.Optional;

/** Watches the espresso machine's boiler on its own thread until another thread calls stop(). */
public final class TemperatureMonitor implements Runnable {
    private final Sensor sensor;
    private boolean running = true;
    private long readings;
    private ShiftSummary summary;

    public TemperatureMonitor(Sensor sensor) {
        this.sensor = Objects.requireNonNull(sensor, "sensor");
    }

    /** The worker's loop: read the sensor until stopped, then publish the shift's summary. */
    @Override
    public void run() {
        int highest = 0;
        while (running) {
            highest = Math.max(highest, sensor.celsius());
            readings++;
        }
        summary = new ShiftSummary(readings, highest);
    }

    /** Called from another thread, such as the café's closing routine. */
    public void stop() {
        running = false;
    }

    /** How many readings the worker has taken so far, for any thread that asks. */
    public long readings() {
        return readings;
    }

    /** The shift's summary once the worker has stopped; empty while it is still running. */
    public Optional<ShiftSummary> summary() {
        return Optional.ofNullable(summary);
    }
}
