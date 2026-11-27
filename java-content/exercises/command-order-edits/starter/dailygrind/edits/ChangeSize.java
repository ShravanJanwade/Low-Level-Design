package dailygrind.edits;

import java.util.Objects;

/** Changes the size of the line at one position; undo restores the old line. */
public final class ChangeSize implements OrderEdit {
    private final Order order;
    private final int index;
    private final Size size;

    public ChangeSize(Order order, int index, Size size) {
        this.order = Objects.requireNonNull(order, "order");
        this.index = index;
        this.size = Objects.requireNonNull(size, "size");
    }

    @Override
    public void execute() {
        throw new UnsupportedOperationException("Replace the line at index with the same drink in the new size, remembering the old line");
    }

    @Override
    public void undo() {
        throw new UnsupportedOperationException("Put the old line back at index");
    }

    @Override
    public String description() {
        return "make line " + (index + 1) + " " + size;
    }
}
