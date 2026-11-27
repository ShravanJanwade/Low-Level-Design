package ruleengine.model;

import java.util.Objects;
import java.util.Optional;

/** What the engine decided, and the name of the rule that decided it, when a rule did. */
public record Outcome(Decision decision, Optional<String> ruleName) {
    public Outcome {
        Objects.requireNonNull(decision, "decision");
        Objects.requireNonNull(ruleName, "ruleName");
    }

    /** The outcome when no rule applies. */
    public static Outcome byDefault(Decision decision) {
        return new Outcome(decision, Optional.empty());
    }

    /** The outcome a rule gives. */
    public static Outcome fromRule(String ruleName, Decision decision) {
        return new Outcome(decision, Optional.of(ruleName));
    }
}
