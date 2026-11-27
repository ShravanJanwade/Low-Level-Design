package dailygrind.fleet;

/** Plans delivery runs: which vehicle can take an order, and how long the trip takes. */
public class Dispatcher {
    public boolean canCarry(Vehicle vehicle, int cups) {
        return cups <= vehicle.capacityCups();
    }

    public int minutesFor(Vehicle vehicle, int km) {
        return vehicle.minutesFor(km);
    }
}
