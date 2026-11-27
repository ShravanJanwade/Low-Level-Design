package dailygrind.parking;

import java.util.Objects;

/** Lets vehicles into the lot as they arrive. */
public final class EntryGate {
    private final ParkingLot lot;

    public EntryGate(ParkingLot lot) {
        this.lot = Objects.requireNonNull(lot, "lot");
    }

    public String admit(String type, String plate) {
        Vehicle vehicle = switch (type) {
            case "MOTORCYCLE" -> new Motorcycle(plate);
            case "CAR" -> new Car(plate);
            case "VAN" -> new Van(plate);
            default -> throw new IllegalArgumentException("Unknown vehicle type: " + type);
        };
        return lot.park(vehicle);
    }
}
