package carrental.model;

import java.util.Objects;

/** One car in the fleet: its number plate and its class. */
public record Car(String plate, CarClass carClass) {
    public Car {
        Objects.requireNonNull(plate, "plate");
        Objects.requireNonNull(carClass, "carClass");
        if (plate.isBlank()) {
            throw new IllegalArgumentException("A car needs a number plate");
        }
    }
}
