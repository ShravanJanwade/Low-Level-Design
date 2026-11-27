package parkinglot.strategy;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import parkinglot.model.ParkingSpot;
import parkinglot.model.Vehicle;

/** Fills the lowest floor first, so upper floors can close when the lot is quiet. */
public final class LowestFloorAllocator implements SpotAllocator {
    private static final Comparator<ParkingSpot> LOWEST_FIRST =
            Comparator.comparingInt(ParkingSpot::floor)
                    .thenComparing(ParkingSpot::size)
                    .thenComparingInt(ParkingSpot::number);

    @Override
    public Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots) {
        Objects.requireNonNull(vehicle, "vehicle");
        return freeSpots.stream()
                .filter(spot -> vehicle.type().fits(spot.size()))
                .min(LOWEST_FIRST);
    }
}
