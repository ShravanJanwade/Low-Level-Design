package dailygrind.fleet;

/** Plans a 3 km run for 10 cups with each vehicle in the fleet. */
public class Main {
    private static final int CUPS = 10;
    private static final int KM = 3;

    public static void main(String[] args) {
        plan("bike", Vehicles.bike());
        plan("scooter", Vehicles.scooter());
        plan("van with 2 racks", Vehicles.van(2));
    }

    private static void plan(String name, Vehicle vehicle) {
        Dispatcher dispatcher = new Dispatcher();
        CostReport report = new CostReport();
        System.out.println(name + ": carries " + CUPS + " cups? "
                + dispatcher.canCarry(vehicle, CUPS) + ", " + KM + " km in "
                + dispatcher.minutesFor(vehicle, KM) + " min, costs "
                + report.costCents(vehicle, KM) + " cents");
    }
}
