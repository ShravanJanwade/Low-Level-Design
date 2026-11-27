package parkinglot.strategy;

import java.util.List;
import java.util.Optional;
import parkinglot.model.ParkingSpot;
import parkinglot.model.Vehicle;

/** Gives each vehicle the smallest free spot it fits, so large spots stay free for large vehicles. */
public final class BestFitAllocator implements SpotAllocator {

    @Override
    public Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots) {
        throw new UnsupportedOperationException(
                "Part 2: pick the smallest free spot the vehicle fits, then the lowest floor, then the lowest number");
    }
}
