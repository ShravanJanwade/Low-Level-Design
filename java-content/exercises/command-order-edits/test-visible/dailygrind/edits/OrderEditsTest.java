package dailygrind.edits;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Undoable order edits")
class OrderEditsTest {
    private static final OrderLine LATTE = new OrderLine("Latte", Size.MEDIUM);
    private static final OrderLine MOCHA = new OrderLine("Mocha", Size.SMALL);
    private static final OrderLine TEA = new OrderLine("Tea", Size.LARGE);

    private final Order order = new Order();
    private final EditHistory history = new EditHistory();

    @Test
    @DisplayName("running an edit applies it")
    void runApplies() {
        history.run(new AddItem(order, LATTE));
        assertEquals(List.of(LATTE), order.lines());
    }

    @Test
    @DisplayName("undo reverses the last edit")
    void undoReverses() {
        history.run(new AddItem(order, LATTE));
        history.undo();
        assertEquals(List.of(), order.lines());
    }

    @Test
    @DisplayName("undoing a removal puts the line back in its old place")
    void undoRemoval() {
        threeLines();
        history.run(new RemoveItem(order, 1));
        assertEquals(List.of(LATTE, TEA), order.lines());
        history.undo();
        assertEquals(List.of(LATTE, MOCHA, TEA), order.lines());
    }

    @Test
    @DisplayName("a size change can be undone")
    void undoSizeChange() {
        history.run(new AddItem(order, LATTE));
        history.run(new ChangeSize(order, 0, Size.LARGE));
        assertEquals(List.of(new OrderLine("Latte", Size.LARGE)), order.lines());
        history.undo();
        assertEquals(List.of(LATTE), order.lines());
    }

    @Test
    @DisplayName("redo applies an undone edit again")
    void redoReapplies() {
        history.run(new AddItem(order, LATTE));
        history.undo();
        history.redo();
        assertEquals(List.of(LATTE), order.lines());
    }

    @Test
    @DisplayName("a new edit clears what could be redone")
    void newEditClearsRedo() {
        history.run(new AddItem(order, LATTE));
        history.undo();
        history.run(new AddItem(order, MOCHA));
        assertFalse(history.canRedo());
    }

    private void threeLines() {
        order.addAt(0, LATTE);
        order.addAt(1, MOCHA);
        order.addAt(2, TEA);
    }
}
