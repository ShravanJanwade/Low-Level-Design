package dailygrind.floor;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The barista's screen: the drinks to make, and any alert. It tells the pickup board directly. */
public final class BaristaScreen {
    private final PickupBoard board;
    private final List<String> queue = new ArrayList<>();
    private String alert = "";

    public BaristaScreen(PickupBoard board) {
        this.board = Objects.requireNonNull(board, "board");
    }

    public void queue(int number, String drink) {
        queue.add("#" + number + " " + drink);
    }

    public void markDone(int number) {
        queue.removeIf(line -> line.startsWith("#" + number + " "));
        board.show(number);
    }

    public void alert(String message) {
        alert = message;
    }

    public String display() {
        String drinks = queue.isEmpty() ? "nothing to make" : String.join(", ", queue);
        return "screen: " + drinks + (alert.isEmpty() ? "" : " | alert: " + alert);
    }
}
