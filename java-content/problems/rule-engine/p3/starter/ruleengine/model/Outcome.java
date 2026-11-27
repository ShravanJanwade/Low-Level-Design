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

    /** Part 3: the outcome a rule gives, with the reason it applied. */
    public static Outcome fromRule(String ruleName, Decision decision, String reason) {
        throw new UnsupportedOperationException("Part 3: keep the reason too, so the outcome can explain itself");
    }

    /** Part 3: why the decision was made, in plain words. */
    public String reason() {
        throw new UnsupportedOperationException("Part 3: return the reason the rule gave, or why the default applied");
    }

    /** Part 3: which rule decided and why, such as "big-meal: category = MEALS AND amount > 7500". */
    public String explanation() {
        throw new UnsupportedOperationException("Part 3: say which rule fired and why, or that the default applied");
    }
}
