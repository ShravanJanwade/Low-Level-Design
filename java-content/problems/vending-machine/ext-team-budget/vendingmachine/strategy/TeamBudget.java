package vendingmachine.strategy;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import vendingmachine.exception.PaymentDeclinedException;

/** Lets staff charge snacks to their team's monthly budget, and keeps each charge for the statement. */
public final class TeamBudget implements PaymentMethod {
    private final String team;
    private final List<Long> charges = new ArrayList<>();
    private long remainingCents;

    public TeamBudget(String team, long budgetCents) {
        this.team = Objects.requireNonNull(team, "team");
        if (budgetCents < 0) {
            throw new IllegalArgumentException("A budget cannot be negative, got " + budgetCents);
        }
        this.remainingCents = budgetCents;
    }

    @Override
    public void charge(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("A charge must be positive, got " + cents);
        }
        if (cents > remainingCents) {
            throw new PaymentDeclinedException(team + " has " + remainingCents + " cents left this month");
        }
        remainingCents -= cents;
        charges.add(cents);
    }

    public long remainingCents() {
        return remainingCents;
    }

    /** Every charge so far, oldest first, for the month's statement. */
    public List<Long> charges() {
        return List.copyOf(charges);
    }
}
