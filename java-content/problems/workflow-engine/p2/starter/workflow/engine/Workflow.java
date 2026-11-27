package workflow.engine;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.SortedSet;
import workflow.exception.InvalidTransitionException;
import workflow.model.Transition;

/** One running workflow, such as purchase order PO-1: its id, its definition and the state it is in. */
public final class Workflow {
    private final String id;
    private final WorkflowDefinition definition;
    private String state;

    Workflow(String id, WorkflowDefinition definition, String initialState) {
        Objects.requireNonNull(id, "id");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A workflow needs an id");
        }
        this.id = id;
        this.definition = definition;
        this.state = initialState;
    }

    /** Moves to the state the table gives for this event, or throws InvalidTransitionException. */
    public void fire(String event) {
        Objects.requireNonNull(event, "event");
        Transition transition = definition.transition(state, event)
                .orElseThrow(() -> new InvalidTransitionException(event, state, allowedEvents()));
        state = transition.to();
    }

    /** Part 2: fires an event that carries a payload, for the guards and actions to read. */
    public void fire(String event, Map<String, String> payload) {
        throw new UnsupportedOperationException(
                "Part 2: take the first row whose guard allows the event, apply its action, then move");
    }

    /** Part 2: the workflow's variables, which callers can read but not change. */
    public Map<String, String> variables() {
        throw new UnsupportedOperationException("Part 2: return a read-only view or copy of the variables");
    }

    public String id() {
        return id;
    }

    public String state() {
        return state;
    }

    /** The events the current state allows, in alphabetical order. */
    public SortedSet<String> allowedEvents() {
        return Collections.unmodifiableSortedSet(definition.events(state));
    }

    /** True in a state with no way out. */
    public boolean isFinished() {
        return allowedEvents().isEmpty();
    }
}
