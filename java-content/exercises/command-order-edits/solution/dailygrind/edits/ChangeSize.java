package dailygrind.edits;

import java.util.Objects;

/** Changes the size of the line at one position; undo restores the old line. */
public final class ChangeSize implements OrderEdit {
    private final Order order;
    private final int index;
    private final Size size;
    private OrderLine before; // saved by execute, used by undo

    public ChangeSize(Order order, int index, Size size) {
        this.order = Objects.requireNonNull(order, "order");
        this.index = index;
        this.size = Objects.requireNonNull(size, "size");
    }

    @Override
    public void execute() {
        before = order.lineAt(index);
        order.replaceAt(index, new OrderLine(before.drink(), size));
    }

    @Override
    public void undo() {
        order.replaceAt(index, before);
    }

    @Override
    public String description() {
        return "make line " + (index + 1) + " " + size;
    }
}
