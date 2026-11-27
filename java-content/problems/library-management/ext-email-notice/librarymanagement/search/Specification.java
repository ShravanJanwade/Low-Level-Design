package librarymanagement.search;

import java.util.Objects;

/** A rule that an item either satisfies or not. Rules combine with and, or and not. Leave this file as it is. */
@FunctionalInterface
public interface Specification<T> {
    boolean isSatisfiedBy(T item);

    default Specification<T> and(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return item -> isSatisfiedBy(item) && other.isSatisfiedBy(item);
    }

    default Specification<T> or(Specification<T> other) {
        Objects.requireNonNull(other, "other");
        return item -> isSatisfiedBy(item) || other.isSatisfiedBy(item);
    }

    default Specification<T> not() {
        return item -> !isSatisfiedBy(item);
    }
}
