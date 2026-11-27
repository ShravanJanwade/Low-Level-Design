package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 2, hidden cases")
class CheckHiddenTest {

    @Test
    @DisplayName("scholar's mate ends in checkmate, and white wins")
    void scholarsMate() {
        Game game = new Game();
        game.move("e2", "e4");
        game.move("e7", "e5");
        game.move("f1", "c4");
        game.move("b8", "c6");
        game.move("d1", "h5");
        game.move("g8", "f6");

        game.move("h5", "f7");

        assertEquals(GameStatus.CHECKMATE, game.status());
        assertEquals(Optional.of(Color.WHITE), game.winner());
    }

    @Test
    @DisplayName("a knight's check cannot be blocked, only answered by a capture or a king move")
    void knightCheck() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "........",
                "........",
                "R..n....",
                "........",
                "....K...");

        assertEquals(GameStatus.CHECK, game.status());
        assertEquals(Set.of("d3"), game.legalMoves("a3"));
        assertEquals(Set.of("d1", "d2", "e2", "f1"), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("in double check only the king may move")
    void doubleCheck() {
        Game game = game(
                "....r..k",
                "........",
                "........",
                "........",
                ".b......",
                "........",
                "R.......",
                "....K...");

        assertEquals(GameStatus.CHECK, game.status());
        assertEquals(Set.of(), game.legalMoves("a2"));
        assertEquals(Set.of("d1", "f1", "f2"), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("a king may not step onto a square a pawn attacks, even an empty one")
    void pawnAttacks() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "........",
                "........",
                "....p...",
                "........",
                "....K...");

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertEquals(Set.of("d1", "e2", "f1"), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("a king may not capture a defended piece, so a position can be checkmate from the start")
    void alreadyCheckmate() {
        Game game = game(
                "....r..k",
                "........",
                "........",
                "........",
                "........",
                "........",
                "....q...",
                "....K...");

        assertEquals(GameStatus.CHECKMATE, game.status());
        assertEquals(Optional.of(Color.BLACK), game.winner());
        assertEquals(Set.of(), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("a pinned rook may still move along the line of the pin")
    void pinnedRook() {
        Game game = game(
                "....r..k",
                "........",
                "........",
                "........",
                "........",
                "........",
                "....R...",
                "....K...");

        assertEquals(Set.of("e3", "e4", "e5", "e6", "e7", "e8"), game.legalMoves("e2"));
    }

    @Test
    @DisplayName("moving into check throws IllegalMoveException and changes nothing")
    void movingIntoCheck() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "........",
                "........",
                "r.......",
                "....K...");

        assertThrows(IllegalMoveException.class, () -> game.move("e1", "e2"));
        assertEquals(Color.WHITE, game.currentTurn());
        assertEquals("white king", game.pieceAt("e1").orElseThrow().toString());
    }

    @Test
    @DisplayName("a game in progress has no winner yet")
    void noWinnerYet() {
        Game game = new Game();
        assertEquals(GameStatus.IN_PROGRESS, game.status());

        game.move("e2", "e4");

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertTrue(game.winner().isEmpty());
    }

    @Test
    @DisplayName("a stalemate is a draw that refuses further moves")
    void stalemateIsOver() {
        Game game = new Game(Board.parse(
                ".......k",
                "........",
                "......Q.",
                "........",
                "........",
                "........",
                "........",
                "K......."), Color.BLACK);

        assertEquals(GameStatus.STALEMATE, game.status());
        assertTrue(game.winner().isEmpty());
        assertThrows(IllegalMoveException.class, () -> game.move("h8", "h7"));
    }

    private static Game game(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }
}
