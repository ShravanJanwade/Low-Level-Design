package dailygrind.counter;

import java.util.StringJoiner;

/** The menu board above the counter: one entry per size, straight from the Size enum. */
public class MenuBoard {
    public String sizes() {
        StringJoiner board = new StringJoiner(" | ");
        for (Size size : Size.values()) {
            board.add(size.label() + " " + size.priceCents());
        }
        return board.toString();
    }
}
