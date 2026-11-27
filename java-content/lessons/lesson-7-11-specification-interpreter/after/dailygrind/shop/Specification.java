package dailygrind.shop;

/** A business rule about one kind of object, which can be combined with other rules. */
public interface Specification<T> {
    boolean isSatisfiedBy(T candidate);

    default Specification<T> and(Specification<T> other) {
        return new And<>(this, other);
    }

    default Specification<T> or(Specification<T> other) {
        return new Or<>(this, other);
    }

    default Specification<T> not() {
        return new Not<>(this);
    }
}
