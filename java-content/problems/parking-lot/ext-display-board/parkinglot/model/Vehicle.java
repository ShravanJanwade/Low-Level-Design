package parkinglot.model;

import java.util.Objects;

/** A vehicle at the gate, known by its number plate. */
public record Vehicle(String plate, VehicleType type) {
    public Vehicle {
        Objects.requireNonNull(plate, "plate");
        Objects.requireNonNull(type, "type");
        if (plate.isBlank()) {
            throw new IllegalArgumentException("A vehicle needs a number plate");
        }
    }
}
