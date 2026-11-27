package ruleengine.engine;

import java.util.List;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.rule.Rule;

/** Runs rules by priority, highest first, and returns the outcome of the first rule that applies. */
public final class RuleEngine {

    public RuleEngine(List<Rule> rules, Decision defaultDecision) {
        throw new UnsupportedOperationException("Part 1: keep the rules, highest priority first, and the default decision");
    }

    /** The outcome of the highest-priority rule that applies, or the default decision when none does. */
    public Outcome evaluate(Expense expense) {
        throw new UnsupportedOperationException("Part 1: ask each rule in priority order, and fall back on the default");
    }
}
