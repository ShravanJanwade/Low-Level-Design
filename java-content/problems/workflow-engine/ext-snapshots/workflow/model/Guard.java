package workflow.model;

import java.util.Map;

/** A condition on a transition: the transition happens only when its guard allows the event. */
@FunctionalInterface
public interface Guard {
    /** The guard of a row that has none: it allows every event. */
    Guard ALWAYS = (event, variables) -> true;

    /** Whether the event may take this transition, given the workflow's variables before it. */
    boolean allows(Event event, Map<String, String> variables);
}
