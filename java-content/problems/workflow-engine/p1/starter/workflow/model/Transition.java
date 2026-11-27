package workflow.model;

import java.util.Objects;

/** One row of a transition table: in state from, the event moves the workflow to state to. */
public record Transition(String from, String event, String to) {
    public Transition {
        requireName(from, "from");
        requireName(event, "event");
        requireName(to, "to");
    }

    private static void requireName(String name, String what) {
        Objects.requireNonNull(name, what);
        if (name.isBlank()) {
            throw new IllegalArgumentException("A transition needs a " + what + " name");
        }
    }
}
