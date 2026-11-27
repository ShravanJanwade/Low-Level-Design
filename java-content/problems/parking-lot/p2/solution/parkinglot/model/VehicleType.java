package parkinglot.model;

/** The kinds of vehicle the lot serves, each with the smallest spot it fits. */
public enum VehicleType {
    MOTORCYCLE(SpotSize.SMALL),
    CAR(SpotSize.COMPACT),
    TRUCK(SpotSize.LARGE);

    private final SpotSize smallestSpot;

    VehicleType(SpotSize smallestSpot) {
        this.smallestSpot = smallestSpot;
    }

    /** True if this vehicle fits a spot of the given size: its own size or any larger one. */
    public boolean fits(SpotSize size) {
        return size.compareTo(smallestSpot) >= 0;
    }
}
