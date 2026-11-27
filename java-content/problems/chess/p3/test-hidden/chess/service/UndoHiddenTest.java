package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 3: undo, hidden cases")
class UndoHiddenTest {
    private static final List<String> START = List.of(
            "rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR");

    @Test
    @DisplayName("undoing every move brings back the starting position")
    void undoEverything() {
        Game game = new Game();
        play(game, "e2-e4", "e7-e5", "f1-c4", "b8-c6", "d1-h5", "g8-f6", "h5-f7");

        for (int i = 0; i < 7; i++) {
            game.undo();
        }

        assertEquals(START, game.boardRows());
        assertEquals(Color.WHITE, game.currentTurn());
        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertEquals(List.of(), game.history());
        assertThrows(IllegalStateException.class, game::undo);
    }

    @Test
    @DisplayName("undo brings back a check that the undone move answered")
    void undoRestoresCheck() {
        Game game = new Game();
        play(game, "e2-e4", "f7-f5", "d1-h5", "g7-g6");

        game.undo();

        assertEquals(GameStatus.CHECK, game.status());
        assertEquals(Color.BLACK, game.currentTurn());
    }

    @Test
    @DisplayName("undoing a capture that promotes brings back both the pawn and the captured piece")
    void undoCapturePromotion() {
        Game game = new Game(Board.parse(
                "....r..k",
                "...P....",
                "........",
                "........",
                "........",
                "........",
                "........",
                "K......."), Color.WHITE);
        game.move("d7", "e8");

        game.undo();

        assertEquals("....r..k", game.boardRows().get(0));
        assertEquals("...P....", game.boardRows().get(1));
    }

    @Test
    @DisplayName("a move played after an undo takes the undone move's place in the history")
    void moveAfterUndo() {
        Game game = new Game();
        play(game, "e2-e4", "e7-e5");

        game.undo();
        game.move("d7", "d5");

        assertEquals(List.of("e4", "d5"), game.history());
        assertEquals("ppp.pppp", game.boardRows().get(1));
    }

    @Test
    @DisplayName("a refused move adds nothing to the history")
    void refusedMoveIsNotRecorded() {
        Game game = new Game();
        game.move("e2", "e4");

        assertThrows(IllegalMoveException.class, () -> game.move("e4", "e5"));

        assertEquals(List.of("e4"), game.history());
        game.undo();
        assertTrue(game.history().isEmpty());
        assertEquals(START, game.boardRows());
    }

    /** Plays moves written as "e2-e4", one after another. */
    private static void play(Game game, String... moves) {
        for (String move : moves) {
            game.move(move.substring(0, 2), move.substring(3));
        }
    }
}
