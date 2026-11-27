package workflow.model;

import java.util.Map;

/**
 * Work done when a transition happens: the variables it sets, worked out only from the event and
 * the variables before it. It returns its changes instead of making them, so the engine applies them.
 */
@FunctionalInterface
public interface Action {
    /** The action of a row that has none: it changes nothing. */
    Action NONE = (event, variables) -> Map.of();

    /** The variables to set or overwrite; an empty map for none. */
    Map<String, String> updates(Event event, Map<String, String> variables);
}
