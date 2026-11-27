package parkinglot.model;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** One floor of the lot and its spots, which never change once the floor is built. */
public record ParkingFloor(int number, List<ParkingSpot> spots) {
    public ParkingFloor {
        if (number < 1) {
            throw new IllegalArgumentException("Floors are numbered from 1, got " + number);
        }
        spots = List.copyOf(Objects.requireNonNull(spots, "spots"));
        if (spots.isEmpty()) {
            throw new IllegalArgumentException("Floor " + number + " needs at least one spot");
        }
        Set<Integer> numbers = new HashSet<>();
        for (ParkingSpot spot : spots) {
            if (spot.floor() != number || !numbers.add(spot.number())) {
                throw new IllegalArgumentException("Spot " + spot.id() + " does not fit floor " + number);
            }
        }
    }

    /** Builds a floor whose spots have these sizes, numbered 1, 2, 3 and so on in the order given. */
    public static ParkingFloor of(int number, SpotSize... sizes) {
        Objects.requireNonNull(sizes, "sizes");
        List<ParkingSpot> spots = new ArrayList<>();
        for (int i = 0; i < sizes.length; i++) {
            spots.add(new ParkingSpot(number, i + 1, sizes[i]));
        }
        return new ParkingFloor(number, spots);
    }
}
