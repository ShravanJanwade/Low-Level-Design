package workflow.engine;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.SortedSet;
import java.util.TreeSet;
import workflow.exception.ReplayException;
import workflow.model.Event;
import workflow.model.Snapshot;
import workflow.model.Transition;

/**
 * A workflow as data: an initial state and a table of transitions, looked up by state, then event.
 * One event may have several rows in a state; their guards decide which one fires, in table order.
 */
public final class WorkflowDefinition {
    private final String initialState;
    private final Map<String, Map<String, List<Transition>>> table = new HashMap<>();

    public WorkflowDefinition(String initialState, List<Transition> transitions) {
        this.initialState = Objects.requireNonNull(initialState, "initialState");
        if (Objects.requireNonNull(transitions, "transitions").isEmpty()) {
            throw new IllegalArgumentException("A workflow needs at least one transition");
        }
        boolean known = false;
        for (Transition transition : transitions) {
            List<Transition> rows = table.computeIfAbsent(transition.from(), state -> new HashMap<>())
                    .computeIfAbsent(transition.event(), event -> new ArrayList<>());
            if (rows.stream().anyMatch(row -> !row.isGuarded())) {
                throw new IllegalArgumentException("A row for " + transition.event() + " in " + transition.from()
                        + " comes after one with no guard, so it could never fire");
            }
            rows.add(transition);
            known |= transition.from().equals(initialState) || transition.to().equals(initialState);
        }
        if (!known) {
            throw new IllegalArgumentException("The initial state " + initialState + " is not in the table");
        }
    }

    /** A new workflow with this id, in the initial state. */
    public Workflow start(String id) {
        return start(id, Map.of());
    }

    /** A new workflow with this id and these starting variables, in the initial state. */
    public Workflow start(String id, Map<String, String> variables) {
        return new Workflow(id, this, initialState, variables);
    }

    /**
     * Rebuilds a workflow by starting it again and firing its events in order. Guards and actions run
     * again, which is safe because they depend only on the event and the variables.
     */
    public Workflow replay(String id, Map<String, String> variables, List<Event> events) {
        return restore(id, new Snapshot(initialState, variables, 0), events);
    }

    /**
     * Rebuilds a workflow from a snapshot and only the events accepted after it, so a long history
     * costs one load and a short replay. A failing event is reported by its number in the whole history.
     */
    public Workflow restore(String id, Snapshot snapshot, List<Event> laterEvents) {
        Workflow workflow = new Workflow(id, this, snapshot);
        int position = snapshot.sequence();
        for (Event event : Objects.requireNonNull(laterEvents, "laterEvents")) {
            position++;
            Objects.requireNonNull(event, "event " + position);
            try {
                workflow.fire(event.name(), event.payload());
            } catch (RuntimeException failed) {
                throw new ReplayException(position, event, failed);
            }
        }
        return workflow;
    }

    /** The rows for this event in this state, in table order; empty when there are none. */
    List<Transition> rows(String state, String event) {
        return table.getOrDefault(state, Map.of()).getOrDefault(event, List.of());
    }

    /** The events the table has rows for in this state, in alphabetical order. */
    SortedSet<String> events(String state) {
        return new TreeSet<>(table.getOrDefault(state, Map.of()).keySet());
    }
}
