package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import chess.model.Board;
import chess.model.Color;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 3: move notation")
class NotationTest {

    @Test
    @DisplayName("the history lists every move in algebraic notation")
    void scholarsMate() {
        Game game = new Game();
        play(game, "e2-e4", "e7-e5", "f1-c4", "b8-c6", "d1-h5", "g8-f6", "h5-f7");

        assertEquals(List.of("e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"), game.history());
    }

    @Test
    @DisplayName("a pawn capture starts with the pawn's file")
    void pawnCapture() {
        Game game = new Game();
        play(game, "e2-e4", "d7-d5", "e4-d5");

        assertEquals(List.of("e4", "d5", "exd5"), game.history());
    }

    @Test
    @DisplayName("a promotion ends in =Q, and a move that gives check ends in +")
    void promotionAndCheck() {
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

        assertEquals(List.of("a8=Q+"), game.history());
    }

    @Test
    @DisplayName("undo removes the last move from the history")
    void undoShortensTheHistory() {
        Game game = new Game();
        play(game, "e2-e4", "e7-e5");

        game.undo();

        assertEquals(List.of("e4"), game.history());
    }

    /** Plays moves written as "e2-e4", one after another. */
    private static void play(Game game, String... moves) {
        for (String move : moves) {
            game.move(move.substring(0, 2), move.substring(3));
        }
    }
}
