package dailygrind.shop;

import java.util.Objects;

/** Satisfied when the rule it wraps is not. */
public record Not<T>(Specification<T> rule) implements Specification<T> {
    public Not {
        Objects.requireNonNull(rule, "rule");
    }

    @Override
    public boolean isSatisfiedBy(T candidate) {
        return !rule.isSatisfiedBy(candidate);
    }

    @Override
    public String toString() {
        return "NOT " + rule;
    }
}
