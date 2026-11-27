package parkinglot.strategy;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import parkinglot.model.Ticket;
import parkinglot.model.VehicleType;

/** Charges each started hour at a rate set for each vehicle type, with a one-hour minimum. */
public final class HourlyFeeStrategy implements FeeStrategy {
    private final Map<VehicleType, Long> rates = new EnumMap<>(VehicleType.class);

    public HourlyFeeStrategy(Map<VehicleType, Long> centsPerHour) {
        Objects.requireNonNull(centsPerHour, "centsPerHour");
        for (VehicleType type : VehicleType.values()) {
            Long rate = centsPerHour.get(type);
            if (rate == null || rate < 0) {
                throw new IllegalArgumentException(type + " needs an hourly rate of zero or more, got " + rate);
            }
            rates.put(type, rate);
        }
    }

    @Override
    public long feeCents(Ticket ticket, Instant exitTime) {
        Objects.requireNonNull(ticket, "ticket");
        Objects.requireNonNull(exitTime, "exitTime");
        if (exitTime.isBefore(ticket.entryTime())) {
            throw new IllegalArgumentException("Ticket " + ticket.id() + " cannot leave before it entered");
        }
        long hours = startedHours(Duration.between(ticket.entryTime(), exitTime));
        return hours * rates.get(ticket.vehicle().type());
    }

    /** Whole hours, plus one for any part of an hour left over, and never less than one. */
    private static long startedHours(Duration stay) {
        long hours = stay.toHours();
        if (stay.compareTo(Duration.ofHours(hours)) > 0) {
            hours++;
        }
        return Math.max(1, hours);
    }
}
