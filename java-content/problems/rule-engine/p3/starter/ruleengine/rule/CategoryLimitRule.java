package ruleengine.rule;

import java.util.Map;
import java.util.Optional;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;

/** Part 3: one rule for every category: an expense over its category's limit gets the decision. */
public record CategoryLimitRule(String name, int priority, Map<Category, Long> limitsCents, Decision decision)
        implements Rule {

    @Override
    public Optional<Outcome> apply(Expense expense) {
        throw new UnsupportedOperationException(
                "Part 3: apply when the expense is over its category's limit, and say which limit");
    }
}
