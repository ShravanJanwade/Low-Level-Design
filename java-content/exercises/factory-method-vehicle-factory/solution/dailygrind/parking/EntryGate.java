package dailygrind.parking;

import java.util.Objects;

/** Lets vehicles into the lot as they arrive. */
public final class EntryGate {
    private final ParkingLot lot;

    public EntryGate(ParkingLot lot) {
        this.lot = Objects.requireNonNull(lot, "lot");
    }

    public String admit(String type, String plate) {
        return lot.park(VehicleFactory.create(type, plate));
    }
}
