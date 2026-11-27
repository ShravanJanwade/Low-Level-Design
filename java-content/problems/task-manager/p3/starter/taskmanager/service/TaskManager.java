package taskmanager.service;

import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import taskmanager.exception.TaskNotFoundException;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;
import taskmanager.spec.TaskSpec;
import taskmanager.store.TaskStore;

/** Creates and changes tasks. Every change stores a new version of the task, stamped with the clock's time. */
public final class TaskManager {
    private final TaskStore store = new TaskStore();
    private final Clock clock;
    private int nextNumber = 1;

    public TaskManager(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Creates an open task with no tags and returns it. Ids are T1, T2 and so on, never reused. */
    public Task create(TaskDetails details) {
        Objects.requireNonNull(details, "details");
        Instant now = clock.instant();
        Task task = new Task("T" + nextNumber++, details, Set.of(), TaskStatus.OPEN, now, now);
        store.put(task);
        return task;
    }

    /** Replaces the task's details. Details equal to the current ones change nothing. */
    public Task update(String id, TaskDetails details) {
        Objects.requireNonNull(details, "details");
        Task current = get(id);
        if (current.details().equals(details)) {
            return current;
        }
        return save(current.withDetails(details, clock.instant()));
    }

    /** Adds a tag, stored trimmed and in lower case. A tag the task already has changes nothing. */
    public Task tag(String id, String tag) {
        String name = normalize(tag);
        Task current = get(id);
        if (current.tags().contains(name)) {
            return current;
        }
        Set<String> tags = new TreeSet<>(current.tags());
        tags.add(name);
        return save(current.withTags(tags, clock.instant()));
    }

    /** Removes a tag. A tag the task does not have changes nothing. */
    public Task untag(String id, String tag) {
        String name = normalize(tag);
        Task current = get(id);
        if (!current.tags().contains(name)) {
            return current;
        }
        Set<String> tags = new TreeSet<>(current.tags());
        tags.remove(name);
        return save(current.withTags(tags, clock.instant()));
    }

    /** Marks an open task done. Completing a done task throws IllegalStateException. */
    public Task complete(String id) {
        Task current = get(id);
        if (current.status() == TaskStatus.DONE) {
            throw new IllegalStateException(id + " is already done");
        }
        return save(current.withStatus(TaskStatus.DONE, clock.instant()));
    }

    public Optional<Task> find(String id) {
        return store.find(Objects.requireNonNull(id, "id"));
    }

    /** Every task, in the order it was created. */
    public List<Task> all() {
        return store.all();
    }

    /** The tasks that meet the rule, in the order they were created. */
    public List<Task> search(TaskSpec filter) {
        Objects.requireNonNull(filter, "filter");
        return store.all().stream().filter(filter::isSatisfiedBy).toList();
    }

    /** The tasks that meet the rule, sorted; tasks the order ranks equal stay in creation order. */
    public List<Task> search(TaskSpec filter, Comparator<Task> order) {
        Objects.requireNonNull(order, "order");
        return search(filter).stream().sorted(order).toList();
    }

    /** Part 3: reverses the latest change that has not been undone. Throws IllegalStateException if there is none. */
    public void undo() {
        throw new UnsupportedOperationException("Part 3: undo the latest change and log it as undid: ...");
    }

    /** Part 3: makes the latest undone change again. Throws IllegalStateException if there is none. */
    public void redo() {
        throw new UnsupportedOperationException("Part 3: redo the latest undone change and log it as redid: ...");
    }

    /** Part 3: whether undo has something to undo. */
    public boolean canUndo() {
        throw new UnsupportedOperationException("Part 3: is there a change to undo?");
    }

    /** Part 3: whether redo has something to redo. */
    public boolean canRedo() {
        throw new UnsupportedOperationException("Part 3: is there an undone change to redo?");
    }

    /** Part 3: every change, undo and redo so far, oldest first. */
    public List<ActivityEntry> activityLog() {
        throw new UnsupportedOperationException("Part 3: return the log of every change, undo and redo");
    }

    private Task get(String id) {
        return find(id).orElseThrow(() -> new TaskNotFoundException(id));
    }

    private Task save(Task task) {
        store.put(task);
        return task;
    }

    private static String normalize(String tag) {
        Objects.requireNonNull(tag, "tag");
        if (tag.isBlank()) {
            throw new IllegalArgumentException("A tag cannot be blank");
        }
        return tag.strip().toLowerCase(Locale.ROOT);
    }
}
