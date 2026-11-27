package dailygrind.board;

import java.util.Objects;

/** The manager's screen for changing what the board shows. */
public final class ManagerConsole {
    private final BoardRefresher board;

    public ManagerConsole(BoardRefresher board) {
        this.board = Objects.requireNonNull(board, "board");
    }

    /** Switches the board to last orders with one new settings object. */
    public void switchToLastOrders() {
        board.apply(new BoardSettings("Last orders", 5));
    }
}
