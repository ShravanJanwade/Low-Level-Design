package parkinglot.strategy;

import java.time.Instant;
import java.util.Objects;
import java.util.Set;
import parkinglot.model.Ticket;

/** Lets monthly pass holders park for free, and prices everyone else with the usual fee rule. */
public final class MonthlyPassFeeStrategy implements FeeStrategy {
    private final Set<String> passPlates;
    private final FeeStrategy everyoneElse;

    public MonthlyPassFeeStrategy(Set<String> passPlates, FeeStrategy everyoneElse) {
        this.passPlates = Set.copyOf(Objects.requireNonNull(passPlates, "passPlates"));
        this.everyoneElse = Objects.requireNonNull(everyoneElse, "everyoneElse");
    }

    @Override
    public long feeCents(Ticket ticket, Instant exitTime) {
        if (passPlates.contains(ticket.vehicle().plate())) {
            return 0;
        }
        return everyoneElse.feeCents(ticket, exitTime);
    }
}
