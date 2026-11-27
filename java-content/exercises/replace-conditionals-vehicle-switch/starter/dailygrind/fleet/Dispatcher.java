package dailygrind.fleet;

/** Plans delivery runs: which vehicle can take an order, and how long the trip takes. */
public class Dispatcher {
    private static final int BIKE_CUPS = 4;
    private static final int SCOOTER_CUPS = 8;
    private static final int CUPS_PER_RACK = 20;
    private static final int BIKE_MINUTES_PER_KM = 4;
    private static final int SCOOTER_MINUTES_PER_KM = 2;
    private static final int VAN_MINUTES_PER_KM = 3;
    private static final int VAN_PARKING_MINUTES = 5;

    public boolean canCarry(Vehicle vehicle, int cups) {
        int capacity;
        String vehicleType = vehicle.vehicleType();
        switch (vehicleType) {
            case "BIKE":
                capacity = BIKE_CUPS;
                break;
            case "SCOOTER":
                capacity = SCOOTER_CUPS;
                break;
            case "VAN":
                capacity = CUPS_PER_RACK * vehicle.racks();
                break;
            default:
                throw new IllegalArgumentException("Unknown vehicle type: " + vehicleType);
        }
        return cups <= capacity;
    }

    public int minutesFor(Vehicle vehicle, int km) {
        String vehicleType = vehicle.vehicleType();
        switch (vehicleType) {
            case "BIKE":
                return BIKE_MINUTES_PER_KM * km;
            case "SCOOTER":
                return SCOOTER_MINUTES_PER_KM * km;
            case "VAN":
                return VAN_MINUTES_PER_KM * km + VAN_PARKING_MINUTES;
            default:
                throw new IllegalArgumentException("Unknown vehicle type: " + vehicleType);
        }
    }
}
