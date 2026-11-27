package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BoardEditor")
class BoardEditorTest {
    private final PriceBoard board = new PriceBoard();
    private final BoardEditor editor = new BoardEditor(board);

    @Test
    @DisplayName("undo puts back the price from before a change")
    void undoSetPrice() {
        board.set("Latte", 450);
        editor.setPrice("Latte", 500);
        editor.undo();
        assertEquals(Optional.of(450L), board.priceOf("Latte"));
    }

    @Test
    @DisplayName("undo puts back a removed drink")
    void undoRemoveDrink() {
        board.set("Chai", 400);
        editor.removeDrink("Chai");
        editor.undo();
        assertEquals(Optional.of(400L), board.priceOf("Chai"));
    }

    @Test
    @DisplayName("undo renames a drink back, keeping its price")
    void undoRenameDrink() {
        board.set("Chai", 400);
        editor.renameDrink("Chai", "Chai latte");
        editor.undo();
        assertEquals("Chai 400", board.toString());
    }
}
