package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Expense;

/** Met when both conditions are met. An OR inside it is bracketed, because AND binds tighter. */
record And(Condition left, Condition right) implements Condition {
    And {
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public boolean test(Expense expense) {
        return left.test(expense) && right.test(expense);
    }

    @Override
    public String describe() {
        return part(left) + " AND " + part(right);
    }

    private static String part(Condition condition) {
        return condition instanceof Or ? "(" + condition.describe() + ")" : condition.describe();
    }
}
