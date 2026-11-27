package dailygrind.fleet;

/** A car in the delivery fleet. Each engine and tuning combination is its own subclass. */
public abstract class Car {
    public abstract int rangeKm();

    public abstract int topSpeedKmh();

    public abstract String describe();
}
