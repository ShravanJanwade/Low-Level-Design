package dailygrind.edits;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Undoable order edits, hidden cases")
class OrderEditsHiddenTest {
    private static final OrderLine LATTE = new OrderLine("Latte", Size.MEDIUM);
    private static final OrderLine MOCHA = new OrderLine("Mocha", Size.SMALL);

    private final Order order = new Order();
    private final EditHistory history = new EditHistory();

    @Test
    @DisplayName("several undos reverse the edits newest first")
    void undoNewestFirst() {
        history.run(new AddItem(order, LATTE));
        history.run(new AddItem(order, MOCHA));
        history.run(new ChangeSize(order, 0, Size.LARGE));
        history.undo();
        assertEquals(List.of(LATTE, MOCHA), order.lines());
        history.undo();
        assertEquals(List.of(LATTE), order.lines());
        history.undo();
        assertEquals(List.of(), order.lines());
    }

    @Test
    @DisplayName("undo with nothing to undo is refused")
    void nothingToUndo() {
        assertThrows(IllegalStateException.class, history::undo);
    }

    @Test
    @DisplayName("redo with nothing to redo is refused")
    void nothingToRedo() {
        assertThrows(IllegalStateException.class, history::redo);
    }

    @Test
    @DisplayName("an edit that fails is not added to the history")
    void failedEditIsNotUndoable() {
        assertThrows(IndexOutOfBoundsException.class, () -> history.run(new RemoveItem(order, 0)));
        assertFalse(history.canUndo());
    }

    @Test
    @DisplayName("undoing the removal of the last line puts it back at the end")
    void undoRemovalOfLastLine() {
        history.run(new AddItem(order, LATTE));
        history.run(new AddItem(order, MOCHA));
        history.run(new RemoveItem(order, 1));
        history.undo();
        assertEquals(List.of(LATTE, MOCHA), order.lines());
    }

    @Test
    @DisplayName("canUndo and canRedo follow the stacks")
    void canUndoAndCanRedo() {
        history.run(new AddItem(order, LATTE));
        assertTrue(history.canUndo());
        history.undo();
        assertFalse(history.canUndo());
        assertTrue(history.canRedo());
    }

    @Test
    @DisplayName("each edit describes itself")
    void descriptions() {
        assertEquals("remove line 2", new RemoveItem(order, 1).description());
        assertEquals("make line 1 LARGE", new ChangeSize(order, 0, Size.LARGE).description());
    }
}
