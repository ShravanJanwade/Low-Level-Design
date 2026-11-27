package carrental.exception;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import java.util.List;

/** Thrown when no car of the class is free for every day of the period. */
public final class NoCarAvailableException extends RuntimeException {
    private final List<String> otherBranches;

    /** Parts 1 and 2: a company with one fleet and no branches. */
    public NoCarAvailableException(CarClass carClass, RentalPeriod period) {
        super("No " + carClass + " car is free from " + period);
        this.otherBranches = List.of();
    }

    /** Part 3: no car is free at this branch; otherBranches are the branches that have one, by name. */
    public NoCarAvailableException(String branch, CarClass carClass, RentalPeriod period, List<String> otherBranches) {
        super("No " + carClass + " car is free at " + branch + " from " + period
                + (otherBranches.isEmpty() ? "; no other branch has one" : "; try " + String.join(" or ", otherBranches)));
        this.otherBranches = List.copyOf(otherBranches);
    }

    /** The other branches with a car of the class free for the whole period, by name. */
    public List<String> otherBranches() {
        return otherBranches;
    }
}
