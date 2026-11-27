package fooddelivery.search;

/** A rule about one kind of object that combines with other rules. Finish the three default methods. */
@FunctionalInterface
public interface Specification<T> {
    boolean isSatisfiedBy(T candidate);

    /** A rule that holds when this rule and the other both hold. */
    default Specification<T> and(Specification<T> other) {
        throw new UnsupportedOperationException("Part 1: match only what both rules match");
    }

    /** A rule that holds when this rule or the other holds. */
    default Specification<T> or(Specification<T> other) {
        throw new UnsupportedOperationException("Part 1: match what either rule matches");
    }

    /** A rule that holds exactly when this one does not. */
    default Specification<T> not() {
        throw new UnsupportedOperationException("Part 1: match what this rule does not");
    }
}
