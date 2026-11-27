package parkinglot.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.model.ParkingSpot;
import parkinglot.model.SpotSize;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;

@DisplayName("LowestFloorAllocator")
class LowestFloorAllocatorTest {
    private static final Vehicle CAR = new Vehicle("CAR-1", VehicleType.CAR);

    @Test
    @DisplayName("a car takes floor 1's large spot before floor 2's compact one")
    void lowerFloorBeatsSize() {
        List<ParkingSpot> free = List.of(new ParkingSpot(1, 4, SpotSize.LARGE), new ParkingSpot(2, 1, SpotSize.COMPACT));

        assertEquals(Optional.of(free.get(0)), new LowestFloorAllocator().findSpot(CAR, free));
    }

    @Test
    @DisplayName("on one floor, the smallest spot that fits comes first")
    void smallestOnTheFloor() {
        List<ParkingSpot> free = List.of(new ParkingSpot(1, 1, SpotSize.LARGE), new ParkingSpot(1, 2, SpotSize.COMPACT));

        assertEquals(Optional.of(free.get(1)), new LowestFloorAllocator().findSpot(CAR, free));
    }
}
