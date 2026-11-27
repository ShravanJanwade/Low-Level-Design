package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Expense;

/** Met when either condition, or both, are met. */
record Or(Condition left, Condition right) implements Condition {
    Or {
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public boolean test(Expense expense) {
        return left.test(expense) || right.test(expense);
    }

    @Override
    public String describe() {
        return left.describe() + " OR " + right.describe();
    }
}
