package ruleengine.engine;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.parse.RuleParser;

/**
 * The current rules, which can be reloaded from text while claims keep arriving. A RuleEngine never
 * changes after it is built, so swapping in a new one is a single atomic step.
 */
public final class RuleBook {
    private final AtomicReference<RuleEngine> engine;
    private final Decision defaultDecision;

    public RuleBook(String rules, Decision defaultDecision) {
        this.defaultDecision = Objects.requireNonNull(defaultDecision, "defaultDecision");
        this.engine = new AtomicReference<>(build(rules));
    }

    /** Reads the new rules first and swaps them in only if every line reads; otherwise the old rules stay. */
    public void reload(String rules) {
        engine.set(build(rules));
    }

    /** Evaluates with whichever rules are current: every claim sees one whole rule set, old or new. */
    public Outcome evaluate(Expense expense) {
        return engine.get().evaluate(expense);
    }

    private RuleEngine build(String rules) {
        return new RuleEngine(RuleParser.parse(rules), defaultDecision);
    }
}
