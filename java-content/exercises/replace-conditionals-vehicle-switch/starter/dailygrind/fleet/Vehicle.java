package dailygrind.fleet;

/** A delivery vehicle. Its type code, "BIKE", "SCOOTER" or "VAN", decides how it is used. */
public class Vehicle {
    private final String vehicleType;
    private final int racks;

    Vehicle(String vehicleType, int racks) {
        this.vehicleType = vehicleType;
        this.racks = racks;
    }

    public String vehicleType() {
        return vehicleType;
    }

    /** The cup racks fitted. Only vans have them; bikes and scooters ignore this. */
    public int racks() {
        return racks;
    }
}
