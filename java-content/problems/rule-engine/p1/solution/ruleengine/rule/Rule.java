package ruleengine.rule;

import java.util.Optional;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;

/** One rule of the engine: a name, a priority, and the outcome it gives the expenses it applies to. */
public interface Rule {
    String name();

    /** Rules with a higher priority run first. */
    int priority();

    /** The outcome for this expense, or empty when the rule does not apply to it. */
    Optional<Outcome> apply(Expense expense);
}
