package workflow.engine;

import java.util.ArrayList;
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
import workflow.model.Snapshot;
import workflow.model.Transition;

/** One running workflow, such as purchase order PO-1: its state, its variables and the events that got it there. */
public final class Workflow {
    private final String id;
    private final WorkflowDefinition definition;
    private final Map<String, String> variables;
    private final List<HistoryEntry> history = new ArrayList<>();
    private String state;
    private int sequence;

    Workflow(String id, WorkflowDefinition definition, String initialState, Map<String, String> variables) {
        this(id, definition, new Snapshot(initialState, variables, 0));
    }

    /** A workflow that carries on from a snapshot; its history holds only the events after it. */
    Workflow(String id, WorkflowDefinition definition, Snapshot from) {
        Objects.requireNonNull(id, "id");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A workflow needs an id");
        }
        this.id = id;
        this.definition = definition;
        this.state = from.state();
        this.variables = new TreeMap<>(from.variables());
        this.sequence = from.sequence();
    }

    /** The state and variables now, and how many events led here. */
    public Snapshot snapshot() {
        return new Snapshot(state, variables, sequence);
    }

    /** Fires an event with no payload. */
    public void fire(String event) {
        fire(event, Map.of());
    }

    /**
     * Takes the first row for this event whose guard allows it, applies its action's updates, moves to
     * its state and records the event in the history. A refused or failing event changes nothing.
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
        history.add(new HistoryEntry(++sequence, event, state, chosen.to()));
        state = chosen.to();
    }

    /** The accepted events, oldest first; callers can read the list but not change it. */
    public List<HistoryEntry> history() {
        return List.copyOf(history);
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
