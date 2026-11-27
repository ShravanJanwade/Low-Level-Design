package workflow.engine;

import java.util.List;
import workflow.model.Transition;

/** A workflow as data: an initial state and a table of transitions, looked up by state, then event. */
public final class WorkflowDefinition {

    public WorkflowDefinition(String initialState, List<Transition> transitions) {
        throw new UnsupportedOperationException("Part 1: check the table and keep it, indexed by state and event");
    }

    /** A new workflow with this id, in the initial state. */
    public Workflow start(String id) {
        throw new UnsupportedOperationException("Part 1: create a workflow in the initial state");
    }
}
