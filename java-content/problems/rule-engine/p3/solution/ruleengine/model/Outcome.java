package ruleengine.model;

import java.util.Objects;
import java.util.Optional;

/** What the engine decided, the rule that decided it when one did, and the reason in plain words. */
public record Outcome(Decision decision, Optional<String> ruleName, String reason) {
    public Outcome {
        Objects.requireNonNull(decision, "decision");
        Objects.requireNonNull(ruleName, "ruleName");
        Objects.requireNonNull(reason, "reason");
    }

    /** The outcome when no rule applies. */
    public static Outcome byDefault(Decision decision) {
        return new Outcome(decision, Optional.empty(), "no rule applied, so the default " + decision + " stands");
    }

    /** The outcome a rule gives, with the reason it applied. */
    public static Outcome fromRule(String ruleName, Decision decision, String reason) {
        return new Outcome(decision, Optional.of(ruleName), reason);
    }

    /** Which rule decided and why, such as "big-meal: category = MEALS AND amount > 7500". */
    public String explanation() {
        return ruleName.map(name -> name + ": " + reason).orElse(reason);
    }
}
