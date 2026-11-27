package dailygrind.prices;

import java.util.List;
import java.util.Objects;

/** Several commands run as one: a single entry in the history, and a single undo for all of them. */
public final class MacroCommand implements Command {
    private final String name;
    private final List<Command> steps;

    public MacroCommand(String name, List<Command> steps) {
        this.name = Objects.requireNonNull(name, "name");
        this.steps = List.copyOf(steps);
    }

    @Override
    public void execute() {
        for (Command step : steps) {
            step.execute();
        }
    }

    @Override
    public void undo() {
        for (int i = steps.size() - 1; i >= 0; i--) {
            steps.get(i).undo();
        }
    }

    @Override
    public String description() {
        return name;
    }
}
