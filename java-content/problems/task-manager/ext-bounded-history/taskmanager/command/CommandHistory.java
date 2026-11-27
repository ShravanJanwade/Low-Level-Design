package taskmanager.command;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** The undo and redo stacks, holding at most the latest changes. Running a new command clears redo. */
public final class CommandHistory {
    /** How far back undo reaches by default; older changes are forgotten. */
    public static final int DEFAULT_LIMIT = 50;

    private final Deque<TaskCommand> undoStack = new ArrayDeque<>();
    private final Deque<TaskCommand> redoStack = new ArrayDeque<>();
    private final int limit;

    public CommandHistory() {
        this(DEFAULT_LIMIT);
    }

    public CommandHistory(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("Undo needs room for at least one change: " + limit);
        }
        this.limit = limit;
    }

    /** Executes the command and makes it the next one to undo, forgetting the oldest beyond the limit. */
    public void run(TaskCommand command) {
        Objects.requireNonNull(command, "command");
        command.execute();
        undoStack.push(command);
        if (undoStack.size() > limit) {
            undoStack.removeLast();
        }
        redoStack.clear();
    }

    /** Undoes the latest command and returns it. */
    public TaskCommand undo() {
        if (undoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to undo");
        }
        TaskCommand command = undoStack.pop();
        command.undo();
        redoStack.push(command);
        return command;
    }

    /** Executes the latest undone command again and returns it. */
    public TaskCommand redo() {
        if (redoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to redo");
        }
        TaskCommand command = redoStack.pop();
        command.execute();
        undoStack.push(command);
        return command;
    }

    public boolean canUndo() {
        return !undoStack.isEmpty();
    }

    public boolean canRedo() {
        return !redoStack.isEmpty();
    }
}
