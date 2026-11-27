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

@DisplayName("Game, part 2: check and checkmate")
class CheckTest {

    @Test
    @DisplayName("a move that gives check puts the other side in check")
    void givingCheck() {
        Game game = new Game();
        game.move("e2", "e4");
        game.move("f7", "f5");

        game.move("d1", "h5");

        assertEquals(GameStatus.CHECK, game.status());
        assertEquals(Color.BLACK, game.currentTurn());
    }

    @Test
    @DisplayName("a king may not step onto an attacked square")
    void kingAvoidsAttackedSquares() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "........",
                "........",
                "r.......",
                "....K...");

        assertEquals(Set.of("d1", "f1"), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("a pinned piece may not leave the line to its king")
    void pinnedPiece() {
        Game game = game(
                "....r..k",
                "........",
                "........",
                "........",
                "........",
                "........",
                "....B...",
                "....K...");

        assertEquals(Set.of(), game.legalMoves("e2"));
    }

    @Test
    @DisplayName("a side in check may only block, capture the checking piece or step away")
    void answeringCheck() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "....rB..",
                "........",
                "...N....",
                "....K..R");

        assertEquals(GameStatus.CHECK, game.status());
        assertEquals(Set.of("d1", "f1", "f2"), game.legalMoves("e1"));
        assertEquals(Set.of("e3"), game.legalMoves("f4"));
        assertEquals(Set.of("e4"), game.legalMoves("d2"));
        assertEquals(Set.of(), game.legalMoves("h1"));
    }

    @Test
    @DisplayName("fool's mate ends the game in checkmate, and black wins")
    void foolsMate() {
        Game game = new Game();
        game.move("f2", "f3");
        game.move("e7", "e5");
        game.move("g2", "g4");

        game.move("d8", "h4");

        assertEquals(GameStatus.CHECKMATE, game.status());
        assertEquals(Optional.of(Color.BLACK), game.winner());
    }

    @Test
    @DisplayName("a king with no safe square and no other move is stalemated")
    void stalemate() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "......Q.",
                "........",
                "........",
                "........",
                "K.......");

        game.move("g5", "g6");

        assertEquals(GameStatus.STALEMATE, game.status());
        assertTrue(game.winner().isEmpty());
    }

    @Test
    @DisplayName("no move is allowed once the game is over")
    void noMovesAfterMate() {
        Game game = new Game();
        game.move("f2", "f3");
        game.move("e7", "e5");
        game.move("g2", "g4");
        game.move("d8", "h4");

        assertThrows(IllegalMoveException.class, () -> game.move("a2", "a3"));
    }

    private static Game game(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }
}
