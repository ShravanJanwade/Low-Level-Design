import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    interface Command {
        void execute();

        void undo();
    }

    static final class Add implements Command {
        private final StringBuilder cup;
        private final char ingredient;

        Add(StringBuilder cup, char ingredient) {
            this.cup = cup;
            this.ingredient = ingredient;
        }

        public void execute() {
            cup.append(ingredient);
        }

        public void undo() {
            cup.deleteCharAt(cup.length() - 1);
        }
    }

    static final class Editor {
        private final Deque<Command> undoStack = new ArrayDeque<>();
        private final Deque<Command> redoStack = new ArrayDeque<>();

        void run(Command command) {
            command.execute();
            undoStack.push(command);
            redoStack.clear();
        }

        void undo() {
            Command command = undoStack.pop();
            command.undo();
            redoStack.push(command);
        }

        void redo() {
            Command command = redoStack.pop();
            command.execute();
            undoStack.push(command);
        }

        boolean canRedo() {
            return !redoStack.isEmpty();
        }
    }

    public static void main(String[] args) {
        StringBuilder cup = new StringBuilder();
        Editor editor = new Editor();
        editor.run(new Add(cup, 'E')); // espresso
        editor.run(new Add(cup, 'M')); // milk
        editor.run(new Add(cup, 'F')); // foam
        editor.undo();
        editor.undo();
        System.out.println(cup);
        editor.redo();
        System.out.println(cup);
        editor.run(new Add(cup, 'S')); // syrup
        System.out.println(cup + " " + editor.canRedo());
    }
}
