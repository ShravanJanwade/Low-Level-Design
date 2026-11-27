package dailygrind.shop;

import java.util.Objects;

/** Satisfied when either rule is. Stops early when the left rule already says yes. */
public record Or<T>(Specification<T> left, Specification<T> right) implements Specification<T> {
    public Or {
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public boolean isSatisfiedBy(T candidate) {
        return left.isSatisfiedBy(candidate) || right.isSatisfiedBy(candidate);
    }

    @Override
    public String toString() {
        return "(" + left + " OR " + right + ")";
    }
}
