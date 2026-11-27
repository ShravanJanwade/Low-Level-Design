package dailygrind.edits;

import java.util.Objects;

/** Removes the line at one position; undo puts the same line back in the same place. */
public final class RemoveItem implements OrderEdit {
    private final Order order;
    private final int index;

    public RemoveItem(Order order, int index) {
        this.order = Objects.requireNonNull(order, "order");
        this.index = index;
    }

    @Override
    public void execute() {
        throw new UnsupportedOperationException("Remove the line at index, and remember it for undo");
    }

    @Override
    public void undo() {
        throw new UnsupportedOperationException("Put the removed line back at the same index");
    }

    @Override
    public String description() {
        return "remove line " + (index + 1);
    }
}
