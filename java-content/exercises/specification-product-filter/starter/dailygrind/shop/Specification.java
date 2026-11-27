package dailygrind.shop;

/** A business rule about one kind of object, which can be combined with other rules. */
public interface Specification<T> {
    boolean isSatisfiedBy(T candidate);

    /** A new rule that is satisfied only when this rule and the other one both are. */
    default Specification<T> and(Specification<T> other) {
        throw new UnsupportedOperationException("Return a rule that needs both this rule and other");
    }

    /** A new rule that is satisfied when this rule or the other one is. */
    default Specification<T> or(Specification<T> other) {
        throw new UnsupportedOperationException("Return a rule that needs this rule or other");
    }

    /** A new rule that is satisfied exactly when this rule is not. */
    default Specification<T> not() {
        throw new UnsupportedOperationException("Return a rule that flips this rule's answer");
    }
}
