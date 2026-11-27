package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import chess.model.Board;
import chess.model.Color;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 3: undo")
class UndoTest {
    private static final List<String> START = List.of(
            "rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR");

    @Test
    @DisplayName("undo takes back the last move and gives the turn back")
    void undoOneMove() {
        Game game = new Game();
        game.move("e2", "e4");

        game.undo();

        assertEquals(START, game.boardRows());
        assertEquals(Color.WHITE, game.currentTurn());
    }

    @Test
    @DisplayName("undo puts a captured piece back on its square")
    void undoCapture() {
        Game game = new Game();
        game.move("e2", "e4");
        game.move("d7", "d5");
        game.move("e4", "d5");

        game.undo();

        assertEquals("black pawn", game.pieceAt("d5").orElseThrow().toString());
        assertEquals("white pawn", game.pieceAt("e4").orElseThrow().toString());
        assertEquals(Color.WHITE, game.currentTurn());
    }

    @Test
    @DisplayName("undoing a promotion brings the pawn back")
    void undoPromotion() {
        Game game = new Game(Board.parse(
                "....k...",
                "P.......",
                "........",
                "........",
                "........",
                "........",
                "........",
                "....K..."), Color.WHITE);
        game.move("a7", "a8");

        game.undo();

        assertEquals("white pawn", game.pieceAt("a7").orElseThrow().toString());
        assertTrue(game.pieceAt("a8").isEmpty());
    }

    @Test
    @DisplayName("undo after checkmate puts the game back in play")
    void undoCheckmate() {
        Game game = new Game();
        game.move("f2", "f3");
        game.move("e7", "e5");
        game.move("g2", "g4");
        game.move("d8", "h4");

        game.undo();

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertTrue(game.winner().isEmpty());
        assertEquals(Color.BLACK, game.currentTurn());
        game.move("d8", "e7");
        assertEquals("black queen", game.pieceAt("e7").orElseThrow().toString());
    }

    @Test
    @DisplayName("undo with no move to take back throws IllegalStateException")
    void nothingToUndo() {
        Game game = new Game();

        assertThrows(IllegalStateException.class, game::undo);
    }
}
