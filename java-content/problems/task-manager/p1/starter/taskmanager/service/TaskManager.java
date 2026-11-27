package taskmanager.service;

import java.time.Clock;
import java.util.List;
import java.util.Optional;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;

/** Creates and changes tasks. Every change stores a new version of the task, stamped with the clock's time. */
public final class TaskManager {

    public TaskManager(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and set up somewhere to store tasks");
    }

    /** Creates an open task with no tags and returns it. Ids are T1, T2 and so on, never reused. */
    public Task create(TaskDetails details) {
        throw new UnsupportedOperationException("Part 1: create an open task with the next id and the clock's time");
    }

    /** Replaces the task's details. Details equal to the current ones change nothing. */
    public Task update(String id, TaskDetails details) {
        throw new UnsupportedOperationException("Part 1: store a new version of the task with these details");
    }

    /** Adds a tag, stored trimmed and in lower case. A tag the task already has changes nothing. */
    public Task tag(String id, String tag) {
        throw new UnsupportedOperationException("Part 1: add the tag in lower case");
    }

    /** Removes a tag. A tag the task does not have changes nothing. */
    public Task untag(String id, String tag) {
        throw new UnsupportedOperationException("Part 1: remove the tag");
    }

    /** Marks an open task done. Completing a done task throws IllegalStateException. */
    public Task complete(String id) {
        throw new UnsupportedOperationException("Part 1: mark the task done");
    }

    public Optional<Task> find(String id) {
        throw new UnsupportedOperationException("Part 1: look the task up by id");
    }

    /** Every task, in the order it was created. */
    public List<Task> all() {
        throw new UnsupportedOperationException("Part 1: list every task, oldest first");
    }
}
