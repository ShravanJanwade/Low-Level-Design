package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 1")
class GameTest {
    private static final List<String> START = List.of(
            "rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR");

    @Test
    @DisplayName("a new game starts with white to move and every piece in place")
    void newGame() {
        Game game = new Game();

        assertEquals(Color.WHITE, game.currentTurn());
        assertEquals(START, game.boardRows());
    }

    @Test
    @DisplayName("a pawn on its starting square may step one or two squares forward")
    void pawnFromStart() {
        assertEquals(Set.of("e3", "e4"), new Game().legalMoves("e2"));
    }

    @Test
    @DisplayName("a knight jumps over the pieces in front of it")
    void knightJumps() {
        assertEquals(Set.of("a3", "c3"), new Game().legalMoves("b1"));
    }

    @Test
    @DisplayName("white has twenty legal moves at the start")
    void twentyOpeningMoves() {
        Game game = new Game();
        int moves = 0;
        for (char file = 'a'; file <= 'h'; file++) {
            for (char rank = '1'; rank <= '8'; rank++) {
                String square = "" + file + rank;
                if (game.pieceAt(square).map(piece -> piece.color() == Color.WHITE).orElse(false)) {
                    moves += game.legalMoves(square).size();
                }
            }
        }

        assertEquals(20, moves);
    }

    @Test
    @DisplayName("a move updates the board and passes the turn")
    void movePassesTheTurn() {
        Game game = new Game();

        game.move("e2", "e4");

        assertEquals(Color.BLACK, game.currentTurn());
        assertTrue(game.pieceAt("e2").isEmpty());
        assertEquals("white pawn", game.pieceAt("e4").orElseThrow().toString());
    }

    @Test
    @DisplayName("a rook slides until a piece blocks it, and may capture an enemy piece")
    void rookSlides() {
        Game game = game(
                "....k...",
                "........",
                "...p....",
                "........",
                "........",
                "........",
                "...R..P.",
                "K.......");

        assertEquals(Set.of("d3", "d4", "d5", "d6", "d1", "c2", "b2", "a2", "e2", "f2"), game.legalMoves("d2"));
    }

    @Test
    @DisplayName("a bishop moves along diagonals and stops at the first piece in its way")
    void bishopDiagonals() {
        Game game = game(
                "....k...",
                "........",
                "p...N...",
                "........",
                "..B.....",
                "........",
                "........",
                "K.......");

        assertEquals(Set.of("d5", "b5", "a6", "d3", "e2", "f1", "b3", "a2"), game.legalMoves("c4"));
    }

    @Test
    @DisplayName("a queen in the middle of an empty board reaches 27 squares")
    void queenReach() {
        Game game = game(
                ".....k..",
                "........",
                "........",
                "........",
                "...Q....",
                "........",
                "........",
                ".......K");

        assertEquals(27, game.legalMoves("d4").size());
    }

    @Test
    @DisplayName("a king steps one square in any direction")
    void kingSteps() {
        Game game = game(
                "k.......",
                "........",
                "........",
                "........",
                "....K...",
                "........",
                "........",
                "........");

        assertEquals(Set.of("d3", "d4", "d5", "e3", "e5", "f3", "f4", "f5"), game.legalMoves("e4"));
    }

    @Test
    @DisplayName("a pawn captures diagonally forward, never straight ahead")
    void pawnCaptures() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "...ppn..",
                "....P...",
                "........",
                "........",
                "K.......");

        assertEquals(Set.of("d5", "f5"), game.legalMoves("e4"));
    }

    @Test
    @DisplayName("a capture takes the captured piece off the board")
    void captureRemovesPiece() {
        Game game = new Game();
        game.move("e2", "e4");
        game.move("d7", "d5");

        game.move("e4", "d5");

        assertEquals("white pawn", game.pieceAt("d5").orElseThrow().toString());
        assertEquals("ppp.pppp", game.boardRows().get(1));
        assertEquals("...P....", game.boardRows().get(3));
    }

    @Test
    @DisplayName("moving the other player's piece throws IllegalMoveException and changes nothing")
    void wrongTurn() {
        Game game = new Game();

        assertThrows(IllegalMoveException.class, () -> game.move("e7", "e5"));
        assertEquals(Color.WHITE, game.currentTurn());
        assertEquals(START, game.boardRows());
    }

    @Test
    @DisplayName("a move the piece's rule does not allow throws IllegalMoveException")
    void moveTheRuleForbids() {
        Game game = new Game();

        assertThrows(IllegalMoveException.class, () -> game.move("a1", "a3"));
        assertThrows(IllegalMoveException.class, () -> game.move("b1", "b3"));
    }

    @Test
    @DisplayName("a pawn that reaches the last rank becomes a queen")
    void promotion() {
        Game game = game(
                "....k...",
                "P.......",
                "........",
                "........",
                "........",
                "........",
                "........",
                "....K...");

        game.move("a7", "a8");

        assertEquals("white queen", game.pieceAt("a8").orElseThrow().toString());
    }

    private static Game game(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }
}
