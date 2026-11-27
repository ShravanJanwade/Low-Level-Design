package workflow.engine;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.SortedSet;
import java.util.TreeSet;
import workflow.model.Transition;

/** A workflow as data: an initial state and a table of transitions, looked up by state, then event. */
public final class WorkflowDefinition {
    private final String initialState;
    private final Map<String, Map<String, Transition>> table = new HashMap<>();

    public WorkflowDefinition(String initialState, List<Transition> transitions) {
        this.initialState = Objects.requireNonNull(initialState, "initialState");
        if (Objects.requireNonNull(transitions, "transitions").isEmpty()) {
            throw new IllegalArgumentException("A workflow needs at least one transition");
        }
        boolean known = false;
        for (Transition transition : transitions) {
            Map<String, Transition> rows = table.computeIfAbsent(transition.from(), state -> new HashMap<>());
            if (rows.putIfAbsent(transition.event(), transition) != null) {
                throw new IllegalArgumentException(transition.from() + " has two rows for " + transition.event());
            }
            known |= transition.from().equals(initialState) || transition.to().equals(initialState);
        }
        if (!known) {
            throw new IllegalArgumentException("The initial state " + initialState + " is not in the table");
        }
    }

    /** A new workflow with this id, in the initial state. */
    public Workflow start(String id) {
        return new Workflow(id, this, initialState);
    }

    /** Part 2: a new workflow with this id and these starting variables, in the initial state. */
    public Workflow start(String id, Map<String, String> variables) {
        throw new UnsupportedOperationException("Part 2: start a workflow that keeps its own copy of the variables");
    }

    /** The row for this event in this state, if the table has one. */
    Optional<Transition> transition(String state, String event) {
        return Optional.ofNullable(table.getOrDefault(state, Map.of()).get(event));
    }

    /** The events the table allows in this state, in alphabetical order. */
    SortedSet<String> events(String state) {
        return new TreeSet<>(table.getOrDefault(state, Map.of()).keySet());
    }
}
