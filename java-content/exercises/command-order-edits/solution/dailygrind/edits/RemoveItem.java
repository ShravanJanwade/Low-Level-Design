package dailygrind.edits;

import java.util.Objects;

/** Removes the line at one position; undo puts the same line back in the same place. */
public final class RemoveItem implements OrderEdit {
    private final Order order;
    private final int index;
    private OrderLine removed; // saved by execute, used by undo

    public RemoveItem(Order order, int index) {
        this.order = Objects.requireNonNull(order, "order");
        this.index = index;
    }

    @Override
    public void execute() {
        removed = order.removeAt(index);
    }

    @Override
    public void undo() {
        order.addAt(index, removed);
    }

    @Override
    public String description() {
        return "remove line " + (index + 1);
    }
}
