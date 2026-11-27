package parkinglot.model;

import java.util.Objects;

/**
 * One spot: its floor, its number on that floor and its size. A spot never changes; the lot keeps
 * track of who is in it.
 */
public record ParkingSpot(int floor, int number, SpotSize size) {
    public ParkingSpot {
        if (floor < 1 || number < 1) {
            throw new IllegalArgumentException("Floors and spots count from 1, got " + floor + "-" + number);
        }
        Objects.requireNonNull(size, "size");
    }

    /** The id printed on tickets, such as "2-5" for spot 5 on floor 2. */
    public String id() {
        return floor + "-" + number;
    }
}
