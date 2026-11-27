package parkinglot.strategy;

import java.time.Instant;
import java.util.Map;
import parkinglot.model.Ticket;
import parkinglot.model.VehicleType;

/** Charges each started hour at a rate set for each vehicle type, with a one-hour minimum. */
public final class HourlyFeeStrategy implements FeeStrategy {

    public HourlyFeeStrategy(Map<VehicleType, Long> centsPerHour) {
        throw new UnsupportedOperationException("Part 2: keep a rate of zero or more for every vehicle type");
    }

    @Override
    public long feeCents(Ticket ticket, Instant exitTime) {
        throw new UnsupportedOperationException("Part 2: charge each started hour at the vehicle type's rate");
    }
}
