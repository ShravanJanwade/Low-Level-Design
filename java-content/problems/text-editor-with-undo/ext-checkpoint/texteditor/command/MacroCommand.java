package texteditor.command;

import java.util.List;
import texteditor.buffer.GapBuffer;

/** Several edits that act as one: applied in order, reverted in reverse order, and undone by one undo. */
public final class MacroCommand implements EditCommand {
    private final List<EditCommand> steps;
    private final int cursorBefore;

    public MacroCommand(List<EditCommand> steps, int cursorBefore) {
        this.steps = List.copyOf(steps);
        this.cursorBefore = cursorBefore;
    }

    @Override
    public void apply(GapBuffer buffer) {
        for (EditCommand step : steps) {
            step.apply(buffer);
        }
    }

    /** Reverts the last step first, so each step finds the text exactly as it left it. */
    @Override
    public void revert(GapBuffer buffer) {
        for (int i = steps.size() - 1; i >= 0; i--) {
            steps.get(i).revert(buffer);
        }
        buffer.moveTo(cursorBefore);
    }
}
