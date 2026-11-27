package carrental.model;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Objects;
import java.util.Set;

/**
 * One customer's claim on one car for a period, with the add-ons they chose. Records never change:
 * withStatus returns a copy. Leave this file as it is.
 */
public record Reservation(
        String id,
        String customer,
        CarClass carClass,
        String plate,
        RentalPeriod period,
        Set<AddOn> addOns,
        ReservationStatus status) {
    public Reservation {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(carClass, "carClass");
        Objects.requireNonNull(plate, "plate");
        Objects.requireNonNull(period, "period");
        Objects.requireNonNull(status, "status");
        EnumSet<AddOn> copy = EnumSet.noneOf(AddOn.class);
        copy.addAll(Objects.requireNonNull(addOns, "addOns"));
        addOns = Collections.unmodifiableSet(copy); // iterates in AddOn order
    }

    /** A new reservation with no add-ons, which starts out RESERVED. */
    public Reservation(String id, String customer, CarClass carClass, String plate, RentalPeriod period) {
        this(id, customer, carClass, plate, period, Set.of(), ReservationStatus.RESERVED);
    }

    /** A new reservation with add-ons, which starts out RESERVED. */
    public Reservation(String id, String customer, CarClass carClass, String plate, RentalPeriod period, Set<AddOn> addOns) {
        this(id, customer, carClass, plate, period, addOns, ReservationStatus.RESERVED);
    }

    /** The same reservation with a new status. */
    public Reservation withStatus(ReservationStatus newStatus) {
        return new Reservation(id, customer, carClass, plate, period, addOns, newStatus);
    }

    /** True while the reservation still claims its car: reserved, or picked up and not yet returned. */
    public boolean isOpen() {
        return status != ReservationStatus.RETURNED;
    }
}
