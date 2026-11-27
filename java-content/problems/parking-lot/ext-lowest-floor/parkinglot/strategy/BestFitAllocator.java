package parkinglot.strategy;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import parkinglot.model.ParkingSpot;
import parkinglot.model.Vehicle;

/** Gives each vehicle the smallest free spot it fits, so large spots stay free for large vehicles. */
public final class BestFitAllocator implements SpotAllocator {
    private static final Comparator<ParkingSpot> BEST_FIRST =
            Comparator.comparing(ParkingSpot::size)
                    .thenComparingInt(ParkingSpot::floor)
                    .thenComparingInt(ParkingSpot::number);

    @Override
    public Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots) {
        Objects.requireNonNull(vehicle, "vehicle");
        return freeSpots.stream()
                .filter(spot -> vehicle.type().fits(spot.size()))
                .min(BEST_FIRST);
    }
}
