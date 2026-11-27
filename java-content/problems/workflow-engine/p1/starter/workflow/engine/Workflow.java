package workflow.engine;

import java.util.SortedSet;

/** One running workflow, such as purchase order PO-1: its id, its definition and the state it is in. */
public final class Workflow {

    /** Moves to the state the table gives for this event, or throws InvalidTransitionException. */
    public void fire(String event) {
        throw new UnsupportedOperationException("Part 1: look up the row for this state and event, and follow it");
    }

    public String id() {
        throw new UnsupportedOperationException("Part 1: return the id");
    }

    public String state() {
        throw new UnsupportedOperationException("Part 1: return the current state");
    }

    /** The events the current state allows, in alphabetical order. */
    public SortedSet<String> allowedEvents() {
        throw new UnsupportedOperationException("Part 1: list the events of the current state's rows");
    }

    /** True in a state with no way out. */
    public boolean isFinished() {
        throw new UnsupportedOperationException("Part 1: no allowed events means finished");
    }
}
