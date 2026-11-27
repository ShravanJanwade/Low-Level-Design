package carrental.model;

import java.util.Objects;

/** One customer's claim on one car for a period. Records never change: withStatus returns a copy. */
public record Reservation(
        String id, String customer, CarClass carClass, String plate, RentalPeriod period, ReservationStatus status) {
    public Reservation {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(carClass, "carClass");
        Objects.requireNonNull(plate, "plate");
        Objects.requireNonNull(period, "period");
        Objects.requireNonNull(status, "status");
    }

    /** A new reservation, which starts out RESERVED. */
    public Reservation(String id, String customer, CarClass carClass, String plate, RentalPeriod period) {
        this(id, customer, carClass, plate, period, ReservationStatus.RESERVED);
    }

    /** The same reservation with a new status. */
    public Reservation withStatus(ReservationStatus newStatus) {
        return new Reservation(id, customer, carClass, plate, period, newStatus);
    }

    /** True while the reservation still claims its car: reserved, or picked up and not yet returned. */
    public boolean isOpen() {
        return status != ReservationStatus.RETURNED;
    }
}
