package dailygrind.prices;

import java.util.Objects;

/** Renames a drink and keeps its price; undo renames it back. */
public final class RenameDrink implements Command {
    private final PriceBoard board;
    private final String from;
    private final String to;

    public RenameDrink(PriceBoard board, String from, String to) {
        this.board = Objects.requireNonNull(board, "board");
        this.from = Objects.requireNonNull(from, "from");
        this.to = Objects.requireNonNull(to, "to");
    }

    @Override
    public void execute() {
        move(from, to);
    }

    @Override
    public void undo() {
        move(to, from);
    }

    @Override
    public String description() {
        return "rename " + from + " to " + to;
    }

    private void move(String oldName, String newName) {
        long cents = board.priceOf(oldName).orElseThrow(() -> new IllegalStateException(oldName + " is not on the board"));
        board.remove(oldName);
        board.set(newName, cents);
    }
}
