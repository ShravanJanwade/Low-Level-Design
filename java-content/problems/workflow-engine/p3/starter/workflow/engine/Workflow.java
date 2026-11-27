package workflow.engine;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.SortedSet;
import java.util.TreeMap;
import workflow.exception.GuardRefusedException;
import workflow.exception.InvalidTransitionException;
import workflow.model.Event;
import workflow.model.HistoryEntry;
import workflow.model.Transition;

/** One running workflow, such as purchase order PO-1: its id, its state, and the variables its actions set. */
public final class Workflow {
    private final String id;
    private final WorkflowDefinition definition;
    private final Map<String, String> variables;
    private String state;

    Workflow(String id, WorkflowDefinition definition, String initialState, Map<String, String> variables) {
        Objects.requireNonNull(id, "id");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A workflow needs an id");
        }
        this.id = id;
        this.definition = definition;
        this.state = initialState;
        this.variables = new TreeMap<>(Objects.requireNonNull(variables, "variables"));
    }

    /** Fires an event with no payload. */
    public void fire(String event) {
        fire(event, Map.of());
    }

    /**
     * Takes the first row for this event whose guard allows it, applies its action's updates and
     * moves to its state. A refused or failing event changes nothing.
     */
    public void fire(String eventName, Map<String, String> payload) {
        Event event = Event.of(eventName, payload);
        List<Transition> rows = definition.rows(state, eventName);
        if (rows.isEmpty()) {
            throw new InvalidTransitionException(eventName, state, allowedEvents());
        }
        Map<String, String> before = Map.copyOf(variables);
        Transition chosen = rows.stream()
                .filter(row -> row.guard().allows(event, before))
                .findFirst()
                .orElseThrow(() -> new GuardRefusedException(eventName, state));
        Map<String, String> updates = Objects.requireNonNull(chosen.action().updates(event, before),
                "an action returns its updates, or an empty map");
        variables.putAll(updates);
        state = chosen.to();
    }

    /** Part 3: the accepted events, oldest first, which callers can read but not change. */
    public List<HistoryEntry> history() {
        throw new UnsupportedOperationException("Part 3: record each accepted event and return them in order");
    }

    /** The workflow's variables, in name order; callers can read them but not change them. */
    public Map<String, String> variables() {
        return Collections.unmodifiableMap(new TreeMap<>(variables));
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
