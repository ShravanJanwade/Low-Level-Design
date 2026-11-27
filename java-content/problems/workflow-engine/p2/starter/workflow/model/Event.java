package workflow.model;

import java.util.Map;
import java.util.Objects;

/** Something that happened to a workflow: a name, such as approve, and the data it carries. */
public record Event(String name, Map<String, String> payload) {
    public Event {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("An event needs a name");
        }
        payload = Map.copyOf(payload);
    }

    public static Event of(String name) {
        return new Event(name, Map.of());
    }

    public static Event of(String name, Map<String, String> payload) {
        return new Event(name, payload);
    }
}
