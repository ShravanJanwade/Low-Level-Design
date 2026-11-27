package tictactoe.command;

import java.util.Objects;
import tictactoe.model.Board;
import tictactoe.model.Mark;

/** One move as an object: execute places the mark, and undo takes it back, counters and all. */
public final class MoveCommand implements Command {
    private final Board board;
    private final int row;
    private final int column;
    private final Mark mark;
    private boolean completedLine;

    public MoveCommand(Board board, int row, int column, Mark mark) {
        this.board = Objects.requireNonNull(board, "board");
        this.row = row;
        this.column = column;
        this.mark = Objects.requireNonNull(mark, "mark");
    }

    @Override
    public void execute() {
        completedLine = board.place(row, column, mark);
    }

    @Override
    public void undo() {
        board.clear(row, column);
        completedLine = false;
    }

    /** Whether this move, when it ran, completed a line for its mark. */
    public boolean completedLine() {
        return completedLine;
    }

    public Mark mark() {
        return mark;
    }
}
