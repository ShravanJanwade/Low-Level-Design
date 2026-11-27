package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import chess.model.Color;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game with redo")
class RedoTest {

    @Test
    @DisplayName("redo plays the undone moves again, in order")
    void redoReplaysUndoneMoves() {
        Game game = new Game();
        game.move("e2", "e4");
        game.move("e7", "e5");
        game.undo();
        game.undo();

        game.redo();
        game.redo();

        assertEquals(List.of("e4", "e5"), game.history());
        assertEquals(Color.WHITE, game.currentTurn());
    }

    @Test
    @DisplayName("a new move after an undo clears what could be redone")
    void newMoveClearsRedo() {
        Game game = new Game();
        game.move("e2", "e4");
        game.undo();

        game.move("d2", "d4");

        assertThrows(IllegalStateException.class, game::redo);
        assertEquals(List.of("d4"), game.history());
    }
}
