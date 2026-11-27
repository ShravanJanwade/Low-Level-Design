package taskmanager.command;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** The undo and redo stacks. Running a new command clears redo, as in every editor. */
public final class CommandHistory {
    private final Deque<TaskCommand> undoStack = new ArrayDeque<>();
    private final Deque<TaskCommand> redoStack = new ArrayDeque<>();

    /** Executes the command and makes it the next one to undo. */
    public void run(TaskCommand command) {
        Objects.requireNonNull(command, "command");
        command.execute();
        undoStack.push(command);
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
