package dailygrind.parking;

import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** Counts the free spots of each size and parks vehicles in them. */
public final class ParkingLot {
    private final Map<SpotSize, Integer> free = new EnumMap<>(SpotSize.class);

    public ParkingLot(int small, int medium, int large) {
        free.put(SpotSize.SMALL, small);
        free.put(SpotSize.MEDIUM, medium);
        free.put(SpotSize.LARGE, large);
    }

    public String park(Vehicle vehicle) {
        Objects.requireNonNull(vehicle, "vehicle");
        SpotSize size = vehicle.spotSize();
        int left = free.get(size);
        if (left == 0) {
            throw new IllegalStateException("No " + size + " spot is free");
        }
        free.put(size, left - 1);
        return vehicle.plate() + " parked in a " + size + " spot";
    }

    public int freeSpots(SpotSize size) {
        return free.get(size);
    }
}
