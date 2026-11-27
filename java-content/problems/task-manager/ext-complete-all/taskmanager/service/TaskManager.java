package taskmanager.service;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import taskmanager.command.CommandHistory;
import taskmanager.command.CreateTaskCommand;
import taskmanager.command.EditTaskCommand;
import taskmanager.command.MacroCommand;
import taskmanager.command.TaskCommand;
import taskmanager.exception.TaskNotFoundException;
import taskmanager.model.ActivityEntry;
import taskmanager.model.Task;
import taskmanager.model.TaskDetails;
import taskmanager.model.TaskStatus;
import taskmanager.spec.TaskSpec;
import taskmanager.spec.TaskSpecs;
import taskmanager.store.TaskStore;

/** Creates, changes and searches tasks. Every change runs as a command, so it can be undone, redone and logged. */
public final class TaskManager {
    private final TaskStore store = new TaskStore();
    private final CommandHistory history = new CommandHistory();
    private final List<ActivityEntry> log = new ArrayList<>();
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
        run(new CreateTaskCommand(store, task));
        return task;
    }

    /** Replaces the task's details. Details equal to the current ones change nothing. */
    public Task update(String id, TaskDetails details) {
        Objects.requireNonNull(details, "details");
        Task current = get(id);
        if (current.details().equals(details)) {
            return current;
        }
        return edit(current, current.withDetails(details, clock.instant()), "updated " + id);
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
        return edit(current, current.withTags(tags, clock.instant()), "tagged " + id + " #" + name);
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
        return edit(current, current.withTags(tags, clock.instant()), "untagged " + id + " #" + name);
    }

    /** Marks an open task done. Completing a done task throws IllegalStateException. */
    public Task complete(String id) {
        Task current = get(id);
        if (current.status() == TaskStatus.DONE) {
            throw new IllegalStateException(id + " is already done");
        }
        return edit(current, current.withStatus(TaskStatus.DONE, clock.instant()), "completed " + id);
    }

    /** Completes every open task the rule matches, as one change that one undo reverses. Returns how many. */
    public int completeAll(TaskSpec filter) {
        Instant now = clock.instant();
        List<TaskCommand> steps = new ArrayList<>();
        for (Task task : search(filter.and(TaskSpecs.hasStatus(TaskStatus.OPEN)))) {
            steps.add(new EditTaskCommand(store, task, task.withStatus(TaskStatus.DONE, now), "completed " + task.id()));
        }
        if (!steps.isEmpty()) {
            run(new MacroCommand(steps, "completed " + steps.size() + " tasks"));
        }
        return steps.size();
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

    /** Reverses the latest change that has not been undone. Throws IllegalStateException if there is none. */
    public void undo() {
        TaskCommand undone = history.undo();
        record("undid: " + undone.description());
    }

    /** Makes the latest undone change again. Throws IllegalStateException if there is none. */
    public void redo() {
        TaskCommand redone = history.redo();
        record("redid: " + redone.description());
    }

    public boolean canUndo() {
        return history.canUndo();
    }

    public boolean canRedo() {
        return history.canRedo();
    }

    /** Every change, undo and redo so far, oldest first. */
    public List<ActivityEntry> activityLog() {
        return List.copyOf(log);
    }

    private Task edit(Task before, Task after, String description) {
        run(new EditTaskCommand(store, before, after, description));
        return after;
    }

    private void run(TaskCommand command) {
        history.run(command);
        record(command.description());
    }

    private void record(String description) {
        log.add(new ActivityEntry(clock.instant(), description));
    }

    private Task get(String id) {
        return find(id).orElseThrow(() -> new TaskNotFoundException(id));
    }

    private static String normalize(String tag) {
        Objects.requireNonNull(tag, "tag");
        if (tag.isBlank()) {
            throw new IllegalArgumentException("A tag cannot be blank");
        }
        return tag.strip().toLowerCase(Locale.ROOT);
    }
}
