package workflow.model;

import java.util.Map;
import java.util.Objects;

/** A workflow's state and variables after its first sequence events, so a rebuild can start there. */
public record Snapshot(String state, Map<String, String> variables, int sequence) {
    public Snapshot {
        Objects.requireNonNull(state, "state");
        variables = Map.copyOf(variables);
        if (sequence < 0) {
            throw new IllegalArgumentException("A snapshot comes after zero or more events");
        }
    }
}
