package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RenameDrink")
class RenameDrinkTest {
    @Test
    @DisplayName("renames a drink, and undo renames it back with the same price")
    void renameAndUndo() {
        PriceBoard board = new PriceBoard();
        board.set("Chai", 400);
        BoardEditor editor = new BoardEditor();
        editor.run(new RenameDrink(board, "Chai", "Chai latte"));
        assertEquals("Chai latte 400", board.toString());
        editor.undo();
        assertEquals("Chai 400", board.toString());
    }
}
