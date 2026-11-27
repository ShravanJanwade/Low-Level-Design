package workflow.exception;

import java.util.Set;

/** Thrown when an event has no row in the table for the workflow's current state. */
public final class InvalidTransitionException extends RuntimeException {
    public InvalidTransitionException(String event, String state, Set<String> allowed) {
        super(event + " is not allowed in " + state + (allowed.isEmpty() ? ", which is final" : "; allowed: " + allowed));
    }
}
