package dailygrind.edits;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The receiver: a customer's order lines, changed only through these small operations. */
public final class Order {
    private final List<OrderLine> lines = new ArrayList<>();

    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }

    public int size() {
        return lines.size();
    }

    public OrderLine lineAt(int index) {
        return lines.get(index);
    }

    public void addAt(int index, OrderLine line) {
        lines.add(index, Objects.requireNonNull(line, "line"));
    }

    /** Removes the line at index and returns it. */
    public OrderLine removeAt(int index) {
        return lines.remove(index);
    }

    /** Puts a new line at index and returns the line it replaced. */
    public OrderLine replaceAt(int index, OrderLine line) {
        return lines.set(index, Objects.requireNonNull(line, "line"));
    }
}
