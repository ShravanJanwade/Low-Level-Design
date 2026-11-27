package dailygrind.parking;

import java.util.Locale;
import java.util.Objects;

/** The one place that turns a vehicle type and a plate into a Vehicle. */
public final class VehicleFactory {
    private VehicleFactory() {}

    public static Vehicle create(String type, String plate) {
        Objects.requireNonNull(type, "type");
        Objects.requireNonNull(plate, "plate");
        if (plate.isBlank()) {
            throw new IllegalArgumentException("A plate cannot be blank");
        }
        return switch (type.toUpperCase(Locale.ROOT)) {
            case "MOTORCYCLE" -> new Motorcycle(plate);
            case "CAR" -> new Car(plate);
            case "VAN" -> new Van(plate);
            default -> throw new IllegalArgumentException("Unknown vehicle type: " + type);
        };
    }
}
