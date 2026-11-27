package fooddelivery.search;

import java.util.Objects;

/** A rule about one kind of object that combines with other rules. */
@FunctionalInterface
public interface Specification<T> {
    boolean isSatisfiedBy(T candidate);

    /** A rule that holds when this rule and the other both hold. */
    default Specification<T> and(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return candidate -> isSatisfiedBy(candidate) && other.isSatisfiedBy(candidate);
    }

    /** A rule that holds when this rule or the other holds. */
    default Specification<T> or(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return candidate -> isSatisfiedBy(candidate) || other.isSatisfiedBy(candidate);
    }

    /** A rule that holds exactly when this one does not. */
    default Specification<T> not() {
        return candidate -> !isSatisfiedBy(candidate);
    }
}
