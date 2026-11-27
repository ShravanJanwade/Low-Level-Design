package dailygrind.shop;

import java.util.Objects;

/** A business rule about one kind of object, which can be combined with other rules. */
public interface Specification<T> {
    boolean isSatisfiedBy(T candidate);

    /** A new rule that is satisfied only when this rule and the other one both are. */
    default Specification<T> and(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return candidate -> isSatisfiedBy(candidate) && other.isSatisfiedBy(candidate);
    }

    /** A new rule that is satisfied when this rule or the other one is. */
    default Specification<T> or(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return candidate -> isSatisfiedBy(candidate) || other.isSatisfiedBy(candidate);
    }

    /** A new rule that is satisfied exactly when this rule is not. */
    default Specification<T> not() {
        return candidate -> !isSatisfiedBy(candidate);
    }
}
