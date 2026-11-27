package dailygrind.edits;

import java.util.Objects;

/** Adds a line at the end of the order; undo removes it again. A finished example to copy. */
public final class AddItem implements OrderEdit {
    private final Order order;
    private final OrderLine line;
    private int index; // saved by execute, used by undo

    public AddItem(Order order, OrderLine line) {
        this.order = Objects.requireNonNull(order, "order");
        this.line = Objects.requireNonNull(line, "line");
    }

    @Override
    public void execute() {
        index = order.size();
        order.addAt(index, line);
    }

    @Override
    public void undo() {
        order.removeAt(index);
    }

    @Override
    public String description() {
        return "add " + line;
    }
}
