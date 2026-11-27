package taskmanager.command;

import java.util.List;
import java.util.Objects;

/** Several commands run as one: undo reverses them all, newest first, in a single step. */
public final class MacroCommand implements TaskCommand {
    private final List<TaskCommand> steps;
    private final String description;

    public MacroCommand(List<TaskCommand> steps, String description) {
        this.steps = List.copyOf(steps);
        this.description = Objects.requireNonNull(description, "description");
        if (this.steps.isEmpty()) {
            throw new IllegalArgumentException("A macro command needs at least one step");
        }
    }

    @Override
    public void execute() {
        steps.forEach(TaskCommand::execute);
    }

    @Override
    public void undo() {
        for (int i = steps.size() - 1; i >= 0; i--) {
            steps.get(i).undo();
        }
    }

    @Override
    public String description() {
        return description;
    }
}
