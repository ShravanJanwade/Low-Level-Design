package dailygrind.shop;

import java.util.Objects;

/** Satisfied when both rules are. Stops early when the left rule already says no. */
public record And<T>(Specification<T> left, Specification<T> right) implements Specification<T> {
    public And {
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public boolean isSatisfiedBy(T candidate) {
        return left.isSatisfiedBy(candidate) && right.isSatisfiedBy(candidate);
    }

    @Override
    public String toString() {
        return "(" + left + " AND " + right + ")";
    }
}
