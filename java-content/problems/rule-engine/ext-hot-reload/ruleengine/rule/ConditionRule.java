package ruleengine.rule;

import java.util.Objects;
import java.util.Optional;
import ruleengine.condition.Condition;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;

/** A rule that gives its decision to every expense its condition matches. */
public record ConditionRule(String name, int priority, Condition condition, Decision decision) implements Rule {
    public ConditionRule {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(condition, "condition");
        Objects.requireNonNull(decision, "decision");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A rule needs a name");
        }
    }

    @Override
    public Optional<Outcome> apply(Expense expense) {
        return condition.test(expense)
                ? Optional.of(Outcome.fromRule(name, decision, condition.describe()))
                : Optional.empty();
    }
}
