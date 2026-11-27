package dailygrind.fleet;

/** Works out what a delivery run costs the café in fuel and wear. */
public class CostReport {
    private static final long SCOOTER_CENTS_PER_KM = 6;
    private static final long VAN_CENTS_PER_KM = 25;

    public long costCents(Vehicle vehicle, int km) {
        String vehicleType = vehicle.vehicleType();
        switch (vehicleType) {
            case "BIKE":
                return 0;
            case "SCOOTER":
                return SCOOTER_CENTS_PER_KM * km;
            case "VAN":
                return VAN_CENTS_PER_KM * km;
            default:
                throw new IllegalArgumentException("Unknown vehicle type: " + vehicleType);
        }
    }
}
