package workflow.model;

import java.util.Objects;

/** One accepted event in a workflow's history: its number, counting from 1, and the states it moved between. */
public record HistoryEntry(int sequence, Event event, String from, String to) {
    public HistoryEntry {
        if (sequence < 1) {
            throw new IllegalArgumentException("History entries are numbered from 1");
        }
        Objects.requireNonNull(event, "event");
        Objects.requireNonNull(from, "from");
        Objects.requireNonNull(to, "to");
    }
}
