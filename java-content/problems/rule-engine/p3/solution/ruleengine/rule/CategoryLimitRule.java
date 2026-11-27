package ruleengine.rule;

import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;

/**
 * One rule for every category: an expense over its category's limit gets the decision, and a
 * category with no limit is left to the next rule. A new kind of rule, added without touching the engine.
 */
public record CategoryLimitRule(String name, int priority, Map<Category, Long> limitsCents, Decision decision)
        implements Rule {
    public CategoryLimitRule {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(decision, "decision");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A rule needs a name");
        }
        limitsCents = Map.copyOf(Objects.requireNonNull(limitsCents, "limitsCents"));
        if (limitsCents.isEmpty()) {
            throw new IllegalArgumentException("A category limit rule needs at least one limit");
        }
        if (limitsCents.values().stream().anyMatch(limit -> limit < 0)) {
            throw new IllegalArgumentException("A limit cannot be negative: " + limitsCents);
        }
    }

    @Override
    public Optional<Outcome> apply(Expense expense) {
        Long limit = limitsCents.get(expense.category());
        if (limit == null || expense.amountCents() <= limit) {
            return Optional.empty();
        }
        String reason = expense.category() + " limit is " + limit + " cents, and this expense is " + expense.amountCents();
        return Optional.of(Outcome.fromRule(name, decision, reason));
    }
}
