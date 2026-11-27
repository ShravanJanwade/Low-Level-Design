package dailygrind.prices;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Edits the price board directly, and keeps a history of string codes so it can undo. */
public final class BoardEditor {
    private final PriceBoard board;
    private final Deque<Edit> history = new ArrayDeque<>();

    public BoardEditor(PriceBoard board) {
        this.board = Objects.requireNonNull(board, "board");
    }

    public void setPrice(String drink, long cents) {
        history.push(new Edit("SET", drink, board.priceOf(drink).orElse(0L)));
        board.set(drink, cents);
    }

    public void removeDrink(String drink) {
        history.push(new Edit("REMOVE", drink, board.priceOf(drink).orElseThrow()));
        board.remove(drink);
    }

    public void renameDrink(String from, String to) {
        long cents = board.priceOf(from).orElseThrow();
        history.push(new Edit("RENAME", from + ">" + to, cents)); // both names squeezed into one field
        board.remove(from);
        board.set(to, cents);
    }

    public void happyHour() {
        setPrice("Latte", 350);
        setPrice("Mocha", 375);
    }

    public void undo() {
        Edit edit = history.pop();
        switch (edit.kind()) {
            case "SET" -> {
                if (edit.oldCents() == 0) {
                    board.remove(edit.drink()); // 0 means "there was no price"
                } else {
                    board.set(edit.drink(), edit.oldCents());
                }
            }
            case "REMOVE" -> board.set(edit.drink(), edit.oldCents());
            case "RENAME" -> {
                String[] names = edit.drink().split(">");
                board.remove(names[1]);
                board.set(names[0], edit.oldCents());
            }
            default -> throw new IllegalStateException("Cannot undo " + edit.kind());
        }
    }

    /** One history entry: the kind of edit, the drink, and its price before the edit. */
    private record Edit(String kind, String drink, long oldCents) {}
}
