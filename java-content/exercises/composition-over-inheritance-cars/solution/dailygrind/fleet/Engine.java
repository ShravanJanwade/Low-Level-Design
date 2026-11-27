package dailygrind.fleet;

/** What powers a car. New kinds of engine keep arriving, so this is an interface. */
public interface Engine {
    int rangeKm();

    String label();
}
