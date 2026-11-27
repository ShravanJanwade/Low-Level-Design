package dailygrind.espresso;

/** A thermometer on the espresso machine. Only the monitor's own thread reads it. */
public interface Sensor {
    int celsius();
}
