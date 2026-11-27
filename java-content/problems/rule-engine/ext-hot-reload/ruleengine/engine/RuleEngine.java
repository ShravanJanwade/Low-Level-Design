package ruleengine.engine;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.rule.Rule;

/** Runs rules by priority, highest first, and returns the outcome of the first rule that applies. */
public final class RuleEngine {
    private static final Comparator<Rule> HIGHEST_PRIORITY_FIRST = Comparator.comparingInt(Rule::priority).reversed();

    private final List<Rule> rules;
    private final Decision defaultDecision;

    public RuleEngine(List<Rule> rules, Decision defaultDecision) {
        this.rules = byPriority(rules);
        this.defaultDecision = Objects.requireNonNull(defaultDecision, "defaultDecision");
    }

    /** The outcome of the highest-priority rule that applies, or the default decision when none does. */
    public Outcome evaluate(Expense expense) {
        Objects.requireNonNull(expense, "expense");
        for (Rule rule : rules) {
            Optional<Outcome> outcome = rule.apply(expense);
            if (outcome.isPresent()) {
                return outcome.get();
            }
        }
        return Outcome.byDefault(defaultDecision);
    }

    /** A sorted copy. List.sort is stable, so rules of equal priority keep the order they were given in. */
    private static List<Rule> byPriority(List<Rule> rules) {
        List<Rule> sorted = new ArrayList<>(Objects.requireNonNull(rules, "rules"));
        Set<String> names = new HashSet<>();
        for (Rule rule : sorted) {
            if (!names.add(Objects.requireNonNull(rule, "rule").name())) {
                throw new IllegalArgumentException("Two rules are named " + rule.name());
            }
        }
        sorted.sort(HIGHEST_PRIORITY_FIRST);
        return List.copyOf(sorted);
    }
}
