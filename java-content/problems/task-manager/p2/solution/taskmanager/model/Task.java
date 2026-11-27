package taskmanager.model;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collections;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;

/** A task as it stands now. Immutable: every change makes a new version with a later updatedAt. */
public record Task(String id, TaskDetails details, Set<String> tags, TaskStatus status, Instant createdAt, Instant updatedAt) {
    public Task {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(details, "details");
        Objects.requireNonNull(status, "status");
        Objects.requireNonNull(createdAt, "createdAt");
        Objects.requireNonNull(updatedAt, "updatedAt");
        tags = Collections.unmodifiableSortedSet(new TreeSet<>(tags));
    }

    public String title() {
        return details.title();
    }

    public Priority priority() {
        return details.priority();
    }

    public LocalDate due() {
        return details.due();
    }

    /** This task with new details, changed at the given time. */
    public Task withDetails(TaskDetails newDetails, Instant at) {
        return new Task(id, newDetails, tags, status, createdAt, at);
    }

    /** This task with a new set of tags, changed at the given time. */
    public Task withTags(Set<String> newTags, Instant at) {
        return new Task(id, details, newTags, status, createdAt, at);
    }

    /** This task with a new status, changed at the given time. */
    public Task withStatus(TaskStatus newStatus, Instant at) {
        return new Task(id, details, tags, newStatus, createdAt, at);
    }
}
