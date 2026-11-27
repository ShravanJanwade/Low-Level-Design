package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Expense;

/** A yes-or-no question about an expense. Conditions combine with and, or and not. */
public interface Condition {
    /** Whether the expense meets this condition. */
    boolean test(Expense expense);

    /** Part 3: this condition in the rule language, such as "category = MEALS AND amount > 7500". */
    default String describe() {
        throw new UnsupportedOperationException("Part 3: describe this condition in the rule language");
    }

    /** Met when both this condition and the other are met. */
    default Condition and(Condition other) {
        Objects.requireNonNull(other, "other");
        return expense -> test(expense) && other.test(expense);
    }

    /** Met when this condition, the other, or both are met. */
    default Condition or(Condition other) {
        Objects.requireNonNull(other, "other");
        return expense -> test(expense) || other.test(expense);
    }

    /** Met exactly when this condition is not. */
    default Condition not() {
        return expense -> !test(expense);
    }
}
