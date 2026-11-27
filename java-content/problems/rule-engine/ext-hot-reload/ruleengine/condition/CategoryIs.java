package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Category;
import ruleengine.model.Expense;

/** Met when the expense is in one category: "category = MEALS". */
record CategoryIs(Category category) implements Condition {
    CategoryIs {
        Objects.requireNonNull(category, "category");
    }

    @Override
    public boolean test(Expense expense) {
        return expense.category() == category;
    }

    @Override
    public String describe() {
        return "category = " + category;
    }
}
