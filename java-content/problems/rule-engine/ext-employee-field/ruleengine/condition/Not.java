package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Expense;

/** Met exactly when the inner condition is not. */
record Not(Condition inner) implements Condition {
    Not {
        Objects.requireNonNull(inner, "inner");
    }

    @Override
    public boolean test(Expense expense) {
        return !inner.test(expense);
    }

    @Override
    public String describe() {
        return "NOT (" + inner.describe() + ")";
    }
}
