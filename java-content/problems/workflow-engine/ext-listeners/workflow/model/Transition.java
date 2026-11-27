package workflow.model;

import java.util.Objects;

/**
 * One row of a transition table: in state from, the event moves the workflow to state to, if the
 * guard allows it, and the action then sets variables.
 */
public record Transition(String from, String event, String to, Guard guard, Action action) {
    public Transition {
        requireName(from, "from");
        requireName(event, "event");
        requireName(to, "to");
        Objects.requireNonNull(guard, "guard");
        Objects.requireNonNull(action, "action");
    }

    /** A row with no guard and no action. */
    public Transition(String from, String event, String to) {
        this(from, event, to, Guard.ALWAYS, Action.NONE);
    }

    /** Whether this row has a guard of its own, rather than Guard.ALWAYS. */
    public boolean isGuarded() {
        return guard != Guard.ALWAYS;
    }

    private static void requireName(String name, String what) {
        Objects.requireNonNull(name, what);
        if (name.isBlank()) {
            throw new IllegalArgumentException("A transition needs a " + what + " name");
        }
    }
}
