package dailygrind.prices;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Objects;

/** The invoker: queues commands, runs them, and keeps the undo and redo stacks and a log. */
public final class BoardEditor {
    private final Deque<Command> queue = new ArrayDeque<>();
    private final Deque<Command> undoStack = new ArrayDeque<>();
    private final Deque<Command> redoStack = new ArrayDeque<>();
    private final List<String> log = new ArrayList<>();

    /** Holds a command to run later, such as at opening time. */
    public void queue(Command command) {
        queue.addLast(Objects.requireNonNull(command, "command"));
    }

    /** Runs every queued command, oldest first. */
    public void runQueued() {
        while (!queue.isEmpty()) {
            run(queue.removeFirst());
        }
    }

    /** Runs a command now. A new command makes everything on the redo stack stale. */
    public void run(Command command) {
        command.execute();
        undoStack.push(command);
        redoStack.clear();
        log.add(command.description());
    }

    public void undo() {
        if (undoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to undo");
        }
        Command command = undoStack.pop();
        command.undo();
        redoStack.push(command);
        log.add("undo " + command.description());
    }

    public void redo() {
        if (redoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to redo");
        }
        Command command = redoStack.pop();
        command.execute();
        undoStack.push(command);
        log.add("redo " + command.description());
    }

    public List<String> queued() {
        return queue.stream().map(Command::description).toList();
    }

    public List<String> log() {
        return List.copyOf(log);
    }
}
