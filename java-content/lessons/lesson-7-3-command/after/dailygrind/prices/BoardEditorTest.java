package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BoardEditor with commands")
class BoardEditorTest {
    private final PriceBoard board = new PriceBoard();
    private final BoardEditor editor = new BoardEditor();

    @Test
    @DisplayName("undo puts back the price from before a change")
    void undoSetPrice() {
        board.set("Latte", 450);
        editor.run(new SetPrice(board, "Latte", 500));
        editor.undo();
        assertEquals(Optional.of(450L), board.priceOf("Latte"));
    }

    @Test
    @DisplayName("one undo reverses a whole macro")
    void undoMacro() {
        board.set("Latte", 450);
        board.set("Mocha", 475);
        editor.run(new MacroCommand("happy hour", List.of(new SetPrice(board, "Latte", 350), new SetPrice(board, "Mocha", 375))));
        editor.undo();
        assertEquals("Latte 450, Mocha 475", board.toString());
    }

    @Test
    @DisplayName("refuses to undo when nothing has run")
    void nothingToUndo() {
        assertThrows(IllegalStateException.class, editor::undo);
    }
}
