package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.model.Position;
import chess.model.Rook;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 1, hidden cases")
class GameHiddenTest {
    private static final List<String> START = List.of(
            "rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR");

    @Test
    @DisplayName("a pawn with a piece right in front of it cannot move forward at all")
    void pawnBlocked() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "........",
                "....n...",
                "....P...",
                "K.......");

        assertEquals(Set.of(), game.legalMoves("e2"));
    }

    @Test
    @DisplayName("a pawn cannot take two steps when the second square is taken")
    void doubleStepBlocked() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "....n...",
                "........",
                "....P...",
                "K.......");

        assertEquals(Set.of("e3"), game.legalMoves("e2"));
    }

    @Test
    @DisplayName("a pawn that has left its starting rank steps one square at a time")
    void pawnAfterItsFirstMove() {
        Game game = new Game();
        game.move("e2", "e3");
        game.move("a7", "a6");

        assertEquals(Set.of("e4"), game.legalMoves("e3"));
    }

    @Test
    @DisplayName("black pawns move down the board")
    void blackPawns() {
        Game game = new Game();
        game.move("e2", "e4");

        assertEquals(Set.of("e6", "e5"), game.legalMoves("e7"));
        game.move("e7", "e5");
        assertEquals("black pawn", game.pieceAt("e5").orElseThrow().toString());
    }

    @Test
    @DisplayName("a pawn cannot capture a piece of its own color")
    void pawnSparesItsOwnSide() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "...NpB..",
                "....P...",
                "........",
                "........",
                "K.......");

        assertEquals(Set.of(), game.legalMoves("e4"));
    }

    @Test
    @DisplayName("a knight in the corner has two moves")
    void knightInTheCorner() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "........",
                "........",
                "........",
                "........",
                "N......K");

        assertEquals(Set.of("b3", "c2"), game.legalMoves("a1"));
    }

    @Test
    @DisplayName("a rook in the corner of an empty board reaches fourteen squares")
    void rookOnAnEmptyBoard() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "........",
                "........",
                "........",
                ".......K",
                "R.......");

        assertEquals(14, game.legalMoves("a1").size());
    }

    @Test
    @DisplayName("no piece can capture a piece of its own color")
    void ownPiecesBlock() {
        Game game = new Game();

        assertEquals(Set.of(), game.legalMoves("a1"));
        assertEquals(Set.of(), game.legalMoves("c1"));
        assertEquals(Set.of(), game.legalMoves("d1"));
        assertEquals(Set.of(), game.legalMoves("e1"));
    }

    @Test
    @DisplayName("an empty square has no legal moves")
    void emptySquare() {
        assertEquals(Set.of(), new Game().legalMoves("e4"));
    }

    @Test
    @DisplayName("moving from an empty square throws IllegalMoveException")
    void moveFromAnEmptySquare() {
        Game game = new Game();

        assertThrows(IllegalMoveException.class, () -> game.move("e4", "e5"));
    }

    @Test
    @DisplayName("a refused move leaves the turn and the board as they were")
    void refusedMoveChangesNothing() {
        Game game = new Game();
        game.move("e2", "e4");

        assertThrows(IllegalMoveException.class, () -> game.move("e4", "e5"));
        assertThrows(IllegalMoveException.class, () -> game.move("d8", "d4"));
        assertEquals(Color.BLACK, game.currentTurn());
        assertEquals("....P...", game.boardRows().get(4));
        assertEquals("pppppppp", game.boardRows().get(1));
    }

    @Test
    @DisplayName("a black pawn that reaches the first rank becomes a black queen")
    void blackPromotion() {
        Game game = new Game(Board.parse(
                "....k...",
                "........",
                "........",
                "........",
                "........",
                "........",
                ".......p",
                "K......."), Color.BLACK);

        game.move("h2", "h1");

        assertEquals("black queen", game.pieceAt("h1").orElseThrow().toString());
    }

    @Test
    @DisplayName("a pawn that captures onto the last rank also becomes a queen")
    void capturePromotion() {
        Game game = game(
                "....r..k",
                "...P....",
                "........",
                "........",
                "........",
                "........",
                "........",
                "K.......");

        game.move("d7", "e8");

        assertEquals("white queen", game.pieceAt("e8").orElseThrow().toString());
        assertTrue(game.pieceAt("d7").isEmpty());
    }

    @Test
    @DisplayName("squares are named a1 to h8, and any other name is rejected")
    void badSquares() {
        Game game = new Game();

        assertThrows(IllegalArgumentException.class, () -> game.legalMoves("i1"));
        assertThrows(IllegalArgumentException.class, () -> game.legalMoves("e9"));
        assertThrows(IllegalArgumentException.class, () -> game.move("e2", "e"));
        assertThrows(IllegalArgumentException.class, () -> game.pieceAt(""));
    }

    @Test
    @DisplayName("a position needs exactly one king of each color")
    void oneKingEach() {
        Board noBlackKing = Board.parse(
                "........", "........", "........", "........", "........", "........", "........", "....K...");
        Board twoWhiteKings = Board.parse(
                "....k...", "........", "........", "........", "........", "........", "........", "K...K...");

        assertThrows(IllegalArgumentException.class, () -> new Game(noBlackKing, Color.WHITE));
        assertThrows(IllegalArgumentException.class, () -> new Game(twoWhiteKings, Color.WHITE));
    }

    @Test
    @DisplayName("the game copies the board it starts from")
    void gameCopiesTheBoard() {
        Board board = Board.standard();
        Game game = new Game(board, Color.WHITE);

        board.place(Position.of("e4"), new Rook(Color.BLACK));

        assertTrue(game.pieceAt("e4").isEmpty());
        assertEquals(START, game.boardRows());
    }

    @Test
    @DisplayName("missing arguments fail fast with NullPointerException")
    void nulls() {
        Game game = new Game();

        assertThrows(NullPointerException.class, () -> game.move(null, "e4"));
        assertThrows(NullPointerException.class, () -> new Game(null, Color.WHITE));
        assertThrows(NullPointerException.class, () -> new Game(Board.standard(), null));
    }

    private static Game game(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }
}
