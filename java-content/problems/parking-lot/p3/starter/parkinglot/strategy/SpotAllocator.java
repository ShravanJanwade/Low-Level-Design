package parkinglot.strategy;

import java.util.List;
import java.util.Optional;
import parkinglot.model.ParkingSpot;
import parkinglot.model.Vehicle;

/** Chooses which free spot a vehicle gets, so the owner can change the rule without touching the lot. */
public interface SpotAllocator {
    /**
     * Picks one of the free spots for this vehicle, or returns empty when none of them fits. The
     * lot passes every free spot, floor by floor, and claims the spot you return.
     */
    Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots);
}
