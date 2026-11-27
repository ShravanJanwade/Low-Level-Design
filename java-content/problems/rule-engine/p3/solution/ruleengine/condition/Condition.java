package ruleengine.condition;

import ruleengine.model.Expense;

/** A yes-or-no question about an expense that can say what it asks. Conditions combine with and, or and not. */
public interface Condition {
    /** Whether the expense meets this condition. */
    boolean test(Expense expense);

    /** This condition in the rule language, such as "category = MEALS AND amount > 7500". */
    String describe();

    /** Met when both this condition and the other are met. */
    default Condition and(Condition other) {
        return new And(this, other);
    }

    /** Met when this condition, the other, or both are met. */
    default Condition or(Condition other) {
        return new Or(this, other);
    }

    /** Met exactly when this condition is not. */
    default Condition not() {
        return new Not(this);
    }
}
