package ruleengine.condition;

import ruleengine.model.Expense;

/** A yes-or-no question about an expense. Conditions combine with and, or and not. */
public interface Condition {
    /** Whether the expense meets this condition. */
    boolean test(Expense expense);

    /** Met when both this condition and the other are met. */
    default Condition and(Condition other) {
        throw new UnsupportedOperationException("Part 1: met when both conditions are met");
    }

    /** Met when this condition, the other, or both are met. */
    default Condition or(Condition other) {
        throw new UnsupportedOperationException("Part 1: met when either condition is met");
    }

    /** Met exactly when this condition is not. */
    default Condition not() {
        throw new UnsupportedOperationException("Part 1: met when this condition is not");
    }
}
